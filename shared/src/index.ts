import activitiesJson from "./activities.json" with { type: "json" };
import type { Activity, ActivityIcon } from "./types.js";

export const TOTAL_DAYS = 25;
export const POINTS_PER_COMPLETION = 10;
export const JOIN_CODE_LENGTH = 6;
export const JOIN_CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const activities: Activity[] = activitiesJson.map((activity) => ({
  ...activity,
  icon: activity.icon as ActivityIcon,
}));

export function getActivity(day: number): Activity | undefined {
  return activities.find((activity) => activity.day === day);
}

export function getUnlockedThrough(now: Date, unlockAll = false): number {
  if (unlockAll) {
    return TOTAL_DAYS;
  }

  const month = now.getMonth() + 1;

  if (month === 12) {
    return Math.min(TOTAL_DAYS, now.getDate());
  }

  if (month === 1) {
    return TOTAL_DAYS;
  }

  return 0;
}

export function isDayUnlocked(day: number, now: Date, unlockAll = false): boolean {
  return day >= 1 && day <= TOTAL_DAYS && day <= getUnlockedThrough(now, unlockAll);
}

export function getNextUnlockAt(now: Date): string | null {
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  if (month === 12 && now.getDate() < TOTAL_DAYS) {
    return new Date(year, 11, now.getDate() + 1).toISOString();
  }

  if (month < 12) {
    return new Date(year, 11, 1).toISOString();
  }

  return null;
}

export function generateJoinCode(
  random: () => number = Math.random,
  length = JOIN_CODE_LENGTH,
): string {
  let code = "";

  for (let index = 0; index < length; index += 1) {
    const position = Math.floor(random() * JOIN_CODE_ALPHABET.length);
    code += JOIN_CODE_ALPHABET[position];
  }

  return code;
}

export * from "./types.js";
