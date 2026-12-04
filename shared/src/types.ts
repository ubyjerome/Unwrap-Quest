export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: string;
}

export interface Group {
  id: string;
  name: string;
  joinCode: string;
  createdBy: string;
  createdAt: string;
}

export interface Membership {
  userId: string;
  groupId: string;
  joinedAt: string;
}

export interface Completion {
  id: string;
  userId: string;
  groupId: string;
  day: number;
  note: string;
  points: number;
  completedAt: string;
}

export type ActivityIcon = "gift" | "ornament" | "star" | "candy";

export interface Activity {
  day: number;
  title: string;
  description: string;
  icon: ActivityIcon;
}

export interface DayInfo extends Activity {
  unlocked: boolean;
}

export interface GroupSummary {
  id: string;
  name: string;
  joinCode: string;
  memberCount: number;
  points: number;
  completedDays: number;
  createdAt: string;
}

export interface GroupMember {
  id: string;
  username: string;
  points: number;
  completedDays: number;
  joinedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  points: number;
  completedDays: number;
  isCurrentUser: boolean;
}

export interface GroupDetails {
  group: Group;
  members: GroupMember[];
  completions: Completion[];
  unlockedThrough: number;
  serverTime: string;
  nextUnlockAt: string | null;
}

export interface CompletionResult {
  completion: Completion;
  totalPoints: number;
  unlockedThrough: number;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}
