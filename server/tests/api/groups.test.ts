import { describe, expect, it } from "vitest";
import request, { type SuperAgentTest } from "supertest";
import { createTestApp } from "../helpers.js";

async function signup(
  agent: SuperAgentTest,
  username: string,
): Promise<void> {
  const response = await agent.post("/api/auth/signup").send({
    username,
    password: "secret123",
    confirmPassword: "secret123",
  });
  expect(response.status).toBe(201);
}

describe("groups API", () => {
  it("creates a group with a six character join code", async () => {
    const { app } = createTestApp();
    const agent = request.agent(app);
    await signup(agent, "santa");

    const response = await agent.post("/api/groups").send({ name: "Sleigh Crew" });

    expect(response.status).toBe(201);
    expect(response.body.group.name).toBe("Sleigh Crew");
    expect(response.body.group.joinCode).toMatch(/^[2-9A-HJ-NP-Z]{6}$/);
    expect(response.body.group.joinCode).toHaveLength(6);
  });

  it("joins a group by code and rejects unknown or malformed codes", async () => {
    const { app } = createTestApp();
    const owner = request.agent(app);
    const friend = request.agent(app);

    await signup(owner, "santa");
    await signup(friend, "elf");
    const created = await owner.post("/api/groups").send({ name: "Sleigh Crew" });
    const code = created.body.group.joinCode as string;

    const malformed = await friend.post("/api/groups/join").send({ code: "A" });
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe("INVALID_JOIN_CODE");

    const unknown = await friend.post("/api/groups/join").send({ code: "ZZZZZZ" });
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe("UNKNOWN_JOIN_CODE");

    const joined = await friend.post("/api/groups/join").send({ code });
    expect(joined.status).toBe(200);
    expect(joined.body.group.id).toBe(created.body.group.id);

    const groups = await friend.get("/api/groups");
    expect(groups.body.groups).toHaveLength(1);
    expect(groups.body.groups[0].memberCount).toBe(2);
    expect(groups.body.groups[0].points).toBe(0);
  });

  it("blocks users who are not members of a group", async () => {
    const { app } = createTestApp();
    const owner = request.agent(app);
    const outsider = request.agent(app);

    await signup(owner, "santa");
    await signup(outsider, "grinch");
    const created = await owner.post("/api/groups").send({ name: "Sleigh Crew" });
    const groupId = created.body.group.id as string;

    const detail = await outsider.get(`/api/groups/${groupId}`);
    expect(detail.status).toBe(403);
    expect(detail.body.error.code).toBe("FORBIDDEN");

    const leaderboard = await outsider.get(`/api/groups/${groupId}/leaderboard`);
    expect(leaderboard.status).toBe(403);

    const completion = await outsider
      .post(`/api/groups/${groupId}/completions`)
      .send({ day: 1 });
    expect(completion.status).toBe(403);

    const list = await outsider.get("/api/groups");
    expect(list.body.groups).toHaveLength(0);
  });

  it("awards server points, prevents duplicates, and updates the leaderboard", async () => {
    const { app } = createTestApp();
    const owner = request.agent(app);
    const friend = request.agent(app);

    await signup(owner, "santa");
    await signup(friend, "elf");
    const created = await owner.post("/api/groups").send({ name: "Sleigh Crew" });
    const groupId = created.body.group.id as string;
    const code = created.body.group.joinCode as string;
    await friend.post("/api/groups/join").send({ code });

    const completed = await friend
      .post(`/api/groups/${groupId}/completions`)
      .send({ day: 1, note: "Called grandma.", points: 999 });

    expect(completed.status).toBe(201);
    expect(completed.body.completion.points).toBe(10);
    expect(completed.body.completion.note).toBe("Called grandma.");
    expect(completed.body.totalPoints).toBe(10);

    const duplicate = await friend
      .post(`/api/groups/${groupId}/completions`)
      .send({ day: 1 });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("ALREADY_COMPLETED");

    const detail = await friend.get(`/api/groups/${groupId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.completions).toHaveLength(1);
    expect(detail.body.unlockedThrough).toBe(25);

    const leaderboard = await owner.get(`/api/groups/${groupId}/leaderboard`);
    expect(leaderboard.status).toBe(200);
    expect(leaderboard.body.leaderboard[0].username).toBe("elf");
    expect(leaderboard.body.leaderboard[0].points).toBe(10);
    expect(leaderboard.body.leaderboard[0].rank).toBe(1);
    expect(leaderboard.body.leaderboard[0].isCurrentUser).toBe(false);
    expect(
      leaderboard.body.leaderboard.find(
        (entry: { username: string }) => entry.username === "santa",
      ).isCurrentUser,
    ).toBe(true);
  });

  it("rejects a locked day when the calendar has not reached it", async () => {
    const { app } = createTestApp({
      devUnlockAll: false,
      now: () => new Date(2026, 10, 15, 12, 0, 0),
    });
    const agent = request.agent(app);

    await signup(agent, "santa");
    const created = await agent.post("/api/groups").send({ name: "Sleigh Crew" });
    const groupId = created.body.group.id as string;

    const locked = await agent
      .post(`/api/groups/${groupId}/completions`)
      .send({ day: 1 });

    expect(locked.status).toBe(403);
    expect(locked.body.error.code).toBe("DAY_LOCKED");
  });

  it("returns the activity list with server unlock state", async () => {
    const { app } = createTestApp({
      devUnlockAll: false,
      now: () => new Date(2026, 11, 3, 12, 0, 0),
    });
    const agent = request.agent(app);
    await signup(agent, "santa");

    const response = await agent.get("/api/days");

    expect(response.status).toBe(200);
    expect(response.body.days).toHaveLength(25);
    expect(response.body.days[2].unlocked).toBe(true);
    expect(response.body.days[3].unlocked).toBe(false);
  });
});
