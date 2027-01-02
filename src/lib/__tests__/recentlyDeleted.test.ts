import { emptyIdentityProfile } from '../../store/types';
import { daysLeft, describeDeleted, isExpired, moveToDeleted, restoreDeleted } from '../recentlyDeleted';

const NOW = new Date('2027-01-10T12:00:00.000Z');
const note = (id: string, day: string) => ({ id, createdAt: `2027-01-${day}T00:00:00.000Z`, title: id, body: '' });
const profile = {
  ...emptyIdentityProfile('p', { archetype: 'A', icon: 'male' as const, name: 'N' }),
  quickNotes: [note('c', '03'), note('b', '02'), note('a', '01')],
};

it('moves an item out of its list and restores it to the same place', () => {
  const deleted = moveToDeleted(profile, 'quickNotes', 'b', NOW);
  expect(deleted.quickNotes.map((n) => n.id)).toEqual(['c', 'a']);
  expect(deleted.recentlyDeleted).toHaveLength(1);

  const restored = restoreDeleted(deleted, 'b');
  expect(restored.quickNotes.map((n) => n.id)).toEqual(['c', 'b', 'a']);
  expect(restored.recentlyDeleted).toEqual([]);
});

it('handles profiles saved before Recently Deleted existed, and unknown ids', () => {
  const { recentlyDeleted: _, ...old } = profile;
  expect(moveToDeleted(old, 'quickNotes', 'a', NOW).recentlyDeleted).toHaveLength(1);
  expect(moveToDeleted(old, 'quickNotes', 'nope', NOW)).toBe(old);
  expect(restoreDeleted(old, 'nope')).toBe(old);
});

it('expires after 30 days, but never on an unreadable date', () => {
  const [entry] = moveToDeleted(profile, 'quickNotes', 'a', NOW).recentlyDeleted!;
  expect(daysLeft(entry, NOW)).toBe(30);
  expect(isExpired(entry, new Date('2027-02-09T11:00:00.000Z'))).toBe(false);
  expect(isExpired(entry, new Date('2027-02-09T12:00:00.000Z'))).toBe(true);
  expect(isExpired({ ...entry, deletedAt: 'bad' }, NOW)).toBe(false);
});

it('never reveals the text of a sealed letter', () => {
  const withLetter = { ...profile, futureSelfLetters: [{ id: 'l', createdAt: NOW.toISOString(), body: 'secret' }] };
  const [entry] = moveToDeleted(withLetter, 'futureSelfLetters', 'l', NOW).recentlyDeleted!;
  expect(describeDeleted(entry)).toBe('Untitled letter');
});
