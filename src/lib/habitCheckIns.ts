import { HabitCheckIn } from '../store/types';

function isSameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

export function checkInsFor(checkIns: HabitCheckIn[], habitId: string) {
  return checkIns.filter((c) => c.habitId === habitId);
}

/** Today's answer for this habit, if it's been given. */
export function todaysCheckIn(checkIns: HabitCheckIn[], habitId: string, now: Date = new Date()): HabitCheckIn | undefined {
  return checkInsFor(checkIns, habitId).find((c) => isSameDay(new Date(c.createdAt), now));
}

export function hasCheckedInToday(checkIns: HabitCheckIn[], habitId: string, now: Date = new Date()): boolean {
  return todaysCheckIn(checkIns, habitId, now) !== undefined;
}

export function successRate(checkIns: HabitCheckIn[], habitId: string): { followed: number; total: number } {
  const mine = checkInsFor(checkIns, habitId);
  return { followed: mine.filter((c) => c.followedThrough).length, total: mine.length };
}
