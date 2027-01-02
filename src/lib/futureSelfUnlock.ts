import { FutureSelfLetter, FutureSelfVideo, LogEntry } from '../store/types';

export function logEntriesSince(logEntries: LogEntry[], sinceIso: string): number {
  const since = new Date(sinceIso).getTime();
  if (Number.isNaN(since)) return 0;
  return logEntries.filter((e) => new Date(e.createdAt).getTime() >= since).length;
}

/**
 * Two unlock modes. 'consistency' pays off showing up, not the calendar: the
 * video stays sealed until the user has logged N Log Book entries since
 * recording it, however long that takes — a date is a countdown you can only
 * wait out, this is a countdown you have to earn.
 *
 * 'date' (or no lockMode, for videos recorded before this existed) keeps the
 * original behavior, with the same fail-open guard as before: a malformed
 * date never permanently locks a recording out of reach.
 */
export function isFutureSelfUnlocked(video: FutureSelfVideo, logEntries: LogEntry[]): boolean {
  if (video.lockMode === 'consistency') {
    return logEntriesSince(logEntries, video.createdAt) >= (video.unlockAfterLogEntries ?? 1);
  }
  const t = new Date(`${video.answerDate}T00:00:00`).getTime();
  if (Number.isNaN(t)) return true;
  return t <= Date.now();
}

/**
 * What's coming up next goes first: videos ready to answer, then locked ones
 * by soonest date, then those earned by logging (they have no date), and
 * finished ones last. Ties keep their existing newest-first order.
 */
export function sortBySchedule(videos: FutureSelfVideo[], logEntries: LogEntry[]): FutureSelfVideo[] {
  const rank = (v: FutureSelfVideo) => {
    if (v.replyVideoUri) return 3;
    if (isFutureSelfUnlocked(v, logEntries)) return 0;
    return v.lockMode === 'consistency' ? 2 : 1;
  };
  return [...videos].sort((a, b) => {
    const byRank = rank(a) - rank(b);
    if (byRank !== 0 || rank(a) !== 1) return byRank;
    return a.answerDate.localeCompare(b.answerDate);
  });
}

type LetterLock = Pick<FutureSelfLetter, 'createdAt' | 'unlockDate' | 'lockMode' | 'unlockAfterLogEntries'>;

export function isLetterLocked(letter: LetterLock, logEntries: LogEntry[]): boolean {
  if (letter.lockMode === 'consistency') {
    return logEntriesSince(logEntries, letter.createdAt) < (letter.unlockAfterLogEntries ?? 1);
  }
  if (!letter.unlockDate) return false;
  const t = new Date(`${letter.unlockDate}T00:00:00`).getTime();
  if (Number.isNaN(t)) return false;
  return t > Date.now();
}

/** Scheduled letters first, soonest date at the top, then those earned by logging, then open ones. */
export function sortLettersBySchedule(letters: FutureSelfLetter[], logEntries: LogEntry[]): FutureSelfLetter[] {
  const locked = letters.filter((l) => isLetterLocked(l, logEntries));
  const dated = locked.filter((l) => l.lockMode !== 'consistency');
  return [
    ...dated.sort((a, b) => a.unlockDate!.localeCompare(b.unlockDate!)),
    ...locked.filter((l) => l.lockMode === 'consistency'),
    ...letters.filter((l) => !isLetterLocked(l, logEntries)),
  ];
}
