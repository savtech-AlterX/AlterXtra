import { AppData, BiometricEntry } from '../store/types';

export const SLEEP_TARGET_MINUTES = 8 * 60;
export const STEP_TARGET = 10000;
export const SESSION_TARGET = 5;

export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const percent = (value: number, target: number) => Math.min(100, Math.round((value / target) * 100));

function mean(values: number[]): number | null {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

/** Scores for the 7 days ending on `end`. A metric with nothing logged is null. */
export function weekScores(data: Pick<AppData, 'biometrics' | 'logEntries' | 'habitCheckIns'>, end: Date) {
  const days = new Set(
    Array.from({ length: 7 }, (_, i) => dayKey(new Date(end.getFullYear(), end.getMonth(), end.getDate() - i)))
  );
  const entries = (data.biometrics ?? []).filter((b) => days.has(b.date));
  const average = (field: Exclude<keyof BiometricEntry, 'date'>) =>
    mean(entries.flatMap((b) => (b[field] === undefined ? [] : [b[field] as number])));
  const inWeek = (createdAt: string) => days.has(dayKey(new Date(createdAt)));

  const sleepMinutes = average('sleepMinutes');
  const steps = average('steps');
  const recovery = average('recovery');
  const energy = average('energy');
  const sessions = data.logEntries.filter((l) => inWeek(l.createdAt)).length;
  const checkIns = data.habitCheckIns.filter((c) => inWeek(c.createdAt));

  const scores = {
    sleep: sleepMinutes === null ? null : percent(sleepMinutes, SLEEP_TARGET_MINUTES),
    recovery: recovery === null ? null : percent(recovery, 10),
    activity: steps === null ? null : percent(steps, STEP_TARGET),
    training: sessions === 0 ? null : percent(sessions, SESSION_TARGET),
    energy: energy === null ? null : percent(energy, 10),
  };
  const habits = checkIns.length
    ? percent(checkIns.filter((c) => c.followedThrough).length, checkIns.length)
    : null;
  const overall = mean([...Object.values(scores), habits].flatMap((v) => (v === null ? [] : [v])));

  return {
    scores,
    sleepMinutes,
    steps,
    sessions,
    overall: overall === null ? null : Math.round(overall),
  };
}
