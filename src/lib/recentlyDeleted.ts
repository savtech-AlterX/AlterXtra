import type { DeletedItem, DeletedKind, IdentityProfile } from '../store/types';

export const RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The parts of the app that feed Recently Deleted, in the order they're shown. */
export const DELETED_SECTIONS: { kind: DeletedKind; title: string }[] = [
  { kind: 'futureSelfLetters', title: 'FUTURE SELF LETTERS' },
  { kind: 'futureSelfVideos', title: 'FUTURE SELF VIDEOS' },
  { kind: 'habitReprograms', title: 'HABITS' },
  { kind: 'logEntries', title: 'LOG BOOK' },
  { kind: 'quickNotes', title: 'QUICK NOTES' },
  { kind: 'calendarEntries', title: 'CALENDAR' },
];

type Listed = { id: string; createdAt: string };

const listOf = (profile: IdentityProfile, kind: DeletedKind) => (profile[kind] ?? []) as Listed[];

export function moveToDeleted(profile: IdentityProfile, kind: DeletedKind, id: string, now = new Date()): IdentityProfile {
  const item = listOf(profile, kind).find((x) => x.id === id);
  if (!item) return profile;
  const entry = { kind, deletedAt: now.toISOString(), item } as DeletedItem;
  return {
    ...profile,
    [kind]: listOf(profile, kind).filter((x) => x.id !== id),
    recentlyDeleted: [entry, ...(profile.recentlyDeleted ?? [])],
  };
}

/** Puts an item back where it was: lists run newest first, by creation time. */
export function restoreDeleted(profile: IdentityProfile, id: string): IdentityProfile {
  const entry = profile.recentlyDeleted?.find((d) => d.item.id === id);
  if (!entry) return profile;
  const list = [...listOf(profile, entry.kind)];
  const at = list.findIndex((x) => x.createdAt < entry.item.createdAt);
  list.splice(at === -1 ? list.length : at, 0, entry.item);
  return {
    ...profile,
    [entry.kind]: list,
    recentlyDeleted: profile.recentlyDeleted!.filter((d) => d !== entry),
  };
}

export function daysLeft(entry: DeletedItem, now = new Date()): number {
  const deletedAt = new Date(entry.deletedAt).getTime();
  // An unreadable date must never be the reason something is destroyed.
  if (Number.isNaN(deletedAt)) return RETENTION_DAYS;
  return Math.max(0, Math.ceil((deletedAt + RETENTION_DAYS * DAY_MS - now.getTime()) / DAY_MS));
}

export const isExpired = (entry: DeletedItem, now = new Date()) => daysLeft(entry, now) === 0;

/** One line naming the item. A letter's text stays hidden: it may still be sealed. */
export function describeDeleted(entry: DeletedItem): string {
  switch (entry.kind) {
    case 'futureSelfLetters':
      return entry.item.title || 'Untitled letter';
    case 'futureSelfVideos':
      return entry.item.question || 'Video message';
    case 'habitReprograms':
      return `${entry.item.trigger} → ${entry.item.replacement}`;
    case 'logEntries':
      return entry.item.proof || entry.item.correction || (entry.item.aligned ? 'Aligned' : 'Misaligned');
    case 'quickNotes':
      return entry.item.title || entry.item.body || 'Untitled Note';
    case 'calendarEntries':
      return entry.item.title;
  }
}
