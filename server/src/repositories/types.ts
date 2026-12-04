import type { Completion, Group, Membership, Session, User } from "@xmas/shared";

export interface UserRepository {
  create(user: User): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  listByIds(ids: string[]): Promise<User[]>;
}

export interface SessionRepository {
  upsert(session: Session): Promise<void>;
  findById(id: string): Promise<Session | null>;
  touch(id: string, expiresAt: string): Promise<void>;
  delete(id: string): Promise<void>;
  deleteExpired(nowIso: string): Promise<void>;
}

export interface GroupRepository {
  create(group: Group): Promise<Group>;
  findById(id: string): Promise<Group | null>;
  findByJoinCode(joinCode: string): Promise<Group | null>;
  listByIds(ids: string[]): Promise<Group[]>;
}

export interface MembershipRepository {
  create(membership: Membership): Promise<Membership>;
  findByUserAndGroup(userId: string, groupId: string): Promise<Membership | null>;
  listByUser(userId: string): Promise<Membership[]>;
  listByGroup(groupId: string): Promise<Membership[]>;
}

export interface CompletionRepository {
  create(completion: Completion): Promise<Completion>;
  listByUserAndGroup(userId: string, groupId: string): Promise<Completion[]>;
  listByGroup(groupId: string): Promise<Completion[]>;
}

export interface Repositories {
  users: UserRepository;
  sessions: SessionRepository;
  groups: GroupRepository;
  memberships: MembershipRepository;
  completions: CompletionRepository;
}

export interface RepositoryBundle {
  repositories: Repositories;
  close: () => Promise<void>;
}
