import { describe, expect, it } from "vitest";
import request from "supertest";
import { createTestApp } from "../helpers.js";

describe("auth API", () => {
  it("returns a null user before login", async () => {
    const { app } = createTestApp();
    const response = await request(app).get("/api/me");

    expect(response.status).toBe(200);
    expect(response.body.user).toBeNull();
  });

  it("validates username format", async () => {
    const { app } = createTestApp();
    const response = await request(app).post("/api/auth/signup").send({
      username: "ab",
      password: "secret123",
      confirmPassword: "secret123",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_USERNAME");
  });

  it("validates matching passwords", async () => {
    const { app } = createTestApp();
    const response = await request(app).post("/api/auth/signup").send({
      username: "santa",
      password: "secret123",
      confirmPassword: "secret124",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("PASSWORD_MISMATCH");
  });

  it("creates a user without returning the password hash", async () => {
    const { app } = createTestApp();
    const response = await request(app).post("/api/auth/signup").send({
      username: "santa_1",
      password: "secret123",
      confirmPassword: "secret123",
    });

    expect(response.status).toBe(201);
    expect(response.body.user.username).toBe("santa_1");
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it("rejects duplicate usernames", async () => {
    const { app } = createTestApp();
    const payload = {
      username: "santa",
      password: "secret123",
      confirmPassword: "secret123",
    };

    await request(app).post("/api/auth/signup").send(payload);
    const response = await request(app).post("/api/auth/signup").send(payload);

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("USERNAME_TAKEN");
  });

  it("returns the same generic error for unknown users and wrong passwords", async () => {
    const { app } = createTestApp();
    await request(app).post("/api/auth/signup").send({
      username: "santa",
      password: "secret123",
      confirmPassword: "secret123",
    });

    const unknownUser = await request(app).post("/api/auth/login").send({
      username: "nobody",
      password: "secret123",
    });
    const wrongPassword = await request(app).post("/api/auth/login").send({
      username: "santa",
      password: "wrongpass",
    });

    expect(unknownUser.status).toBe(401);
    expect(wrongPassword.status).toBe(401);
    expect(unknownUser.body).toEqual(wrongPassword.body);
    expect(unknownUser.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("logs in, returns the current user, and logs out", async () => {
    const { app } = createTestApp();
    const agent = request.agent(app);

    await agent.post("/api/auth/signup").send({
      username: "santa",
      password: "secret123",
      confirmPassword: "secret123",
    });

    const login = await agent.post("/api/auth/login").send({
      username: "santa",
      password: "secret123",
    });
    expect(login.status).toBe(200);

    const me = await agent.get("/api/me");
    expect(me.status).toBe(200);
    expect(me.body.user.username).toBe("santa");

    const logout = await agent.post("/api/auth/logout");
    expect(logout.status).toBe(200);

    const afterLogout = await agent.get("/api/me");
    expect(afterLogout.body.user).toBeNull();
  });
});
