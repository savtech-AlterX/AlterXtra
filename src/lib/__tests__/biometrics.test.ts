import { weekScores } from '../biometrics';

const empty = { biometrics: [], logEntries: [], habitCheckIns: [] };
const today = new Date(2026, 11, 27);

test('shows nothing rather than a made-up score', () => {
  expect(weekScores(empty, today).overall).toBeNull();
});

test('scores only what was logged in the week', () => {
  const data = {
    ...empty,
    biometrics: [
      { date: '2026-12-27', sleepMinutes: 480, steps: 5000 },
      { date: '2026-12-01', sleepMinutes: 60 },
    ],
  };
  const week = weekScores(data, today);
  expect(week.scores.sleep).toBe(100);
  expect(week.scores.activity).toBe(50);
  expect(week.scores.energy).toBeNull();
  expect(week.overall).toBe(75);
});
