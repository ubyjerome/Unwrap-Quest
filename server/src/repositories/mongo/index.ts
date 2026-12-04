import type { Completion, Group, Membership, Session, User } from "@xmas/shared";
import { MongoClient, MongoServerError, type Db } from "mongodb";
import { DuplicateKeyError } from "../../lib/errors.js";
import type {
  CompletionRepository,
  GroupRepository,
  MembershipRepository,
  Repositories,
  RepositoryBundle,
  SessionRepository,
  UserRepository,
} from "../types.js";

interface UserDoc {
  _id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionDoc {
  _id: string;
  userId: string;
  expiresAt: Date;
}

interface GroupDoc {
  _id: string;
  name: string;
  joinCode: string;
  createdBy: string;
  createdAt: string;
}

interface MembershipDoc {
  _id: string;
  userId: string;
  groupId: string;
  joinedAt: string;
}

interface CompletionDoc {
  _id: string;
  userId: string;
  groupId: string;
  day: number;
  note: string;
  points: number;
  completedAt: string;
}

function isDuplicate(error: unknown): boolean {
  return error instanceof MongoServerError && error.code === 11000;
}

function toUser(doc: UserDoc): User {
  return {
    id: doc._id,
    username: doc.username,
    passwordHash: doc.passwordHash,
    createdAt: doc.createdAt,
  };
}

function toGroup(doc: GroupDoc): Group {
  return {
    id: doc._id,
    name: doc.name,
    joinCode: doc.joinCode,
    createdBy: doc.createdBy,
    createdAt: doc.createdAt,
  };
}

function toMembership(doc: MembershipDoc): Membership {
  return {
    userId: doc.userId,
    groupId: doc.groupId,
    joinedAt: doc.joinedAt,
  };
}

function toCompletion(doc: CompletionDoc): Completion {
  return {
    id: doc._id,
    userId: doc.userId,
    groupId: doc.groupId,
    day: doc.day,
    note: doc.note,
    points: doc.points,
    completedAt: doc.completedAt,
  };
}

function buildRepositories(db: Db): Repositories {
  const usersCollection = db.collection<UserDoc>("users");
  const sessionsCollection = db.collection<SessionDoc>("sessions");
  const groupsCollection = db.collection<GroupDoc>("groups");
  const membershipsCollection = db.collection<MembershipDoc>("memberships");
  const completionsCollection = db.collection<CompletionDoc>("completions");

  const users: UserRepository = {
    async create(user) {
      try {
        await usersCollection.insertOne({
          _id: user.id,
          username: user.username,
          passwordHash: user.passwordHash,
          createdAt: user.createdAt,
        });
        return user;
      } catch (error) {
        if (isDuplicate(error)) {
          throw new DuplicateKeyError("username");
        }
        throw error;
      }
    },
    async findById(id) {
      const doc = await usersCollection.findOne({ _id: id });
      return doc ? toUser(doc) : null;
    },
    async findByUsername(username) {
      const doc = await usersCollection.findOne({ username });
      return doc ? toUser(doc) : null;
    },
    async listByIds(ids) {
      if (ids.length === 0) {
        return [];
      }
      const docs = await usersCollection.find({ _id: { $in: ids } }).toArray();
      return docs.map(toUser);
    },
  };

  const sessions: SessionRepository = {
    async upsert(session) {
      await sessionsCollection.replaceOne(
        { _id: session.id },
        {
          userId: session.userId,
          expiresAt: new Date(session.expiresAt),
        },
        { upsert: true },
      );
    },
    async findById(id) {
      const doc = await sessionsCollection.findOne({ _id: id });
      if (!doc) {
        return null;
      }
      const session: Session = {
        id: doc._id,
        userId: doc.userId,
        expiresAt: doc.expiresAt.toISOString(),
      };
      return session;
    },
    async touch(id, expiresAt) {
      await sessionsCollection.updateOne(
        { _id: id },
        { $set: { expiresAt: new Date(expiresAt) } },
      );
    },
    async delete(id) {
      await sessionsCollection.deleteOne({ _id: id });
    },
    async deleteExpired(nowIso) {
      await sessionsCollection.deleteMany({ expiresAt: { $lte: new Date(nowIso) } });
    },
  };

  const groups: GroupRepository = {
    async create(group) {
      try {
        await groupsCollection.insertOne({
          _id: group.id,
          name: group.name,
          joinCode: group.joinCode,
          createdBy: group.createdBy,
          createdAt: group.createdAt,
        });
        return group;
      } catch (error) {
        if (isDuplicate(error)) {
          throw new DuplicateKeyError("joinCode");
        }
        throw error;
      }
    },
    async findById(id) {
      const doc = await groupsCollection.findOne({ _id: id });
      return doc ? toGroup(doc) : null;
    },
    async findByJoinCode(joinCode) {
      const doc = await groupsCollection.findOne({ joinCode });
      return doc ? toGroup(doc) : null;
    },
    async listByIds(ids) {
      if (ids.length === 0) {
        return [];
      }
      const docs = await groupsCollection.find({ _id: { $in: ids } }).toArray();
      return docs.map(toGroup);
    },
  };

  const memberships: MembershipRepository = {
    async create(membership) {
      try {
        await membershipsCollection.insertOne({
          _id: `${membership.userId}:${membership.groupId}`,
          userId: membership.userId,
          groupId: membership.groupId,
          joinedAt: membership.joinedAt,
        });
        return membership;
      } catch (error) {
        if (isDuplicate(error)) {
          throw new DuplicateKeyError("membership");
        }
        throw error;
      }
    },
    async findByUserAndGroup(userId, groupId) {
      const doc = await membershipsCollection.findOne({
        _id: `${userId}:${groupId}`,
      });
      return doc ? toMembership(doc) : null;
    },
    async listByUser(userId) {
      const docs = await membershipsCollection.find({ userId }).toArray();
      return docs.map(toMembership);
    },
    async listByGroup(groupId) {
      const docs = await membershipsCollection.find({ groupId }).toArray();
      return docs.map(toMembership);
    },
  };

  const completions: CompletionRepository = {
    async create(completion) {
      try {
        await completionsCollection.insertOne({
          _id: completion.id,
          userId: completion.userId,
          groupId: completion.groupId,
          day: completion.day,
          note: completion.note,
          points: completion.points,
          completedAt: completion.completedAt,
        });
        return completion;
      } catch (error) {
        if (isDuplicate(error)) {
          throw new DuplicateKeyError("completion");
        }
        throw error;
      }
    },
    async listByUserAndGroup(userId, groupId) {
      const docs = await completionsCollection
        .find({ userId, groupId })
        .sort({ day: 1 })
        .toArray();
      return docs.map(toCompletion);
    },
    async listByGroup(groupId) {
      const docs = await completionsCollection
        .find({ groupId })
        .sort({ day: 1 })
        .toArray();
      return docs.map(toCompletion);
    },
  };

  return { users, sessions, groups, memberships, completions };
}

export async function createMongoRepositories(uri: string): Promise<RepositoryBundle> {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
  });

  await client.connect();
  const db = client.db();

  await Promise.all([
    db.collection("users").createIndex({ username: 1 }, { unique: true }),
    db.collection("groups").createIndex({ joinCode: 1 }, { unique: true }),
    db
      .collection("completions")
      .createIndex({ userId: 1, groupId: 1, day: 1 }, { unique: true }),
    db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);

  const repositories = buildRepositories(db);

  return {
    repositories,
    close: async () => {
      await client.close();
    },
  };
}

export type { Db };
