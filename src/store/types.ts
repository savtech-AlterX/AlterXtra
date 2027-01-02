// Everything but 'male', 'female' and 'mystery' is a hairstyle variant of the
// same two figures — each gets its own choose-icon glyph and identity mark.
// Values are persisted, so existing names stay put even as the art changes
// ('male-mohawk' is the short curly style).
export type AppIconChoice =
  | 'male'
  | 'male-mohawk'
  | 'male-tousled'
  | 'male-slick'
  | 'female'
  | 'female-curly'
  | 'mystery';

export type Identity = {
  archetype: string;
  icon: AppIconChoice;
  name: string;
  email?: string;
  createdAt?: string;
  proAthleteWhy?: string;
};

// What's been filled in so far on the onboarding screens, before there's a
// real Identity to save. Persisted so a force-quit mid-onboarding doesn't
// silently throw away a name/icon/email the user already typed — cleared the
// moment a real Identity is created.
export type OnboardingDraft = {
  icon?: AppIconChoice;
  name?: string;
  email?: string;
  customArchetype?: string;
};

export type LimitedBelief = {
  id: string;
  createdAt: string;
  belief: string;
  origin: string;
  replacement: string;
};

export type HabitReprogram = {
  id: string;
  createdAt: string;
  trigger: string;
  oldHabit: string;
  replacement: string;
  reward: string;
  identityStatement: string;
};

// A check-in logged against a specific HabitReprogram — closes the loop
// between "I intend to replace X with Y" and "did that actually happen today."
export type HabitCheckIn = {
  id: string;
  habitId: string;
  createdAt: string;
  followedThrough: boolean;
};

// A single "in identity" session, started/stopped either in-app or from the
// lock screen / home screen widget. endedAt is null while the session is
// still running.
export type IdentitySession = {
  id: string;
  startedAt: string;
  endedAt: string | null;
};

export type QuickNote = {
  id: string;
  createdAt: string;
  title: string;
  body: string;
};

export type JournalEntry = {
  id: string;
  createdAt: string;
  date: string;
  title?: string;
  body: string;
};

export type FutureSelfLetter = {
  id: string;
  createdAt: string;
  title?: string;
  body: string;
  // Absent means readable immediately. Set means the letter's body stays
  // hidden — only the fact that it's sealed shows — until this date.
  unlockDate?: string;
  // 'consistency' ignores the date and opens after this many Log Book entries
  // since createdAt, same as FutureSelfVideo. Absent means 'date'.
  lockMode?: 'date' | 'consistency';
  unlockAfterLogEntries?: number;
};

export type FutureSelfVideo = {
  id: string;
  createdAt: string;
  question: string;
  videoUri: string;
  answerDate: string;
  // Absent (or 'date') means the original date-only behavior: unlocked once
  // answerDate has passed. 'consistency' ignores the date for unlocking and
  // instead requires unlockAfterLogEntries Log Book entries since createdAt
  // — a payoff earned by showing up, not by the calendar turning over.
  lockMode?: 'date' | 'consistency';
  unlockAfterLogEntries?: number;
  replyVideoUri?: string;
  repliedAt?: string;
};

export type GoalStep = {
  text: string;
  done: boolean;
};

export type Goal = {
  id: string;
  createdAt: string;
  objective: string;
  targetDate: string;
  steps: GoalStep[];
  consequence?: string;
  // Checked-out overdue goals leave active screens but remain in history.
  dismissedAt?: string;
};

export type LogEntry = {
  id: string;
  createdAt: string;
  aligned: boolean;
  proof: string;
  correction: string;
};

export type CalendarEntry = {
  id: string;
  createdAt: string;
  date: string;
  title: string;
  notes?: string;
};

export type Album = {
  id: string;
  createdAt: string;
  title: string;
  photoUris: string[];
};

// Something the user deleted, held for 30 days in case they want it back.
export type DeletedItem =
  | { kind: 'futureSelfLetters'; deletedAt: string; item: FutureSelfLetter }
  | { kind: 'futureSelfVideos'; deletedAt: string; item: FutureSelfVideo }
  | { kind: 'habitReprograms'; deletedAt: string; item: HabitReprogram }
  | { kind: 'logEntries'; deletedAt: string; item: LogEntry }
  | { kind: 'quickNotes'; deletedAt: string; item: QuickNote }
  | { kind: 'calendarEntries'; deletedAt: string; item: CalendarEntry };
export type DeletedKind = DeletedItem['kind'];

// Everything scoped to a single identity — diary, goals, habits, the lot.
// `useAppData().data` always exposes the ACTIVE profile's shape (see
// AppDataContext), so every screen that reads `data.journalEntries` etc.
// keeps working unchanged regardless of how many identities exist.
export type AppData = {
  identity: Identity | null;
  onboardingDraft: OnboardingDraft | null;
  journalEntries: JournalEntry[];
  calendarEntries: CalendarEntry[];
  futureSelfLetters: FutureSelfLetter[];
  futureSelfVideos: FutureSelfVideo[];
  goals: Goal[];
  logEntries: LogEntry[];
  albums: Album[];
  limitedBeliefs: LimitedBelief[];
  habitReprograms: HabitReprogram[];
  habitCheckIns: HabitCheckIn[];
  quickNotes: QuickNote[];
  identitySessions: IdentitySession[];
  // Timestamps of app opens, newest first — powers the "when do you actually
  // open this" stat on Growth. Capped at MAX_APP_OPENS (see AppDataContext)
  // so years of daily use don't grow this unboundedly; recency is what the
  // stat needs, not full history.
  appOpens: string[];
  // Absent on data saved before Recently Deleted existed.
  recentlyDeleted?: DeletedItem[];
};

export const emptyAppData: AppData = {
  identity: null,
  onboardingDraft: null,
  journalEntries: [],
  calendarEntries: [],
  futureSelfLetters: [],
  futureSelfVideos: [],
  goals: [],
  logEntries: [],
  albums: [],
  limitedBeliefs: [],
  habitReprograms: [],
  habitCheckIns: [],
  quickNotes: [],
  identitySessions: [],
  appOpens: [],
};

// One identity's complete, independent world — its own diary, goals,
// habits, beliefs, log book, photos, streaks. Structurally the same as
// AppData minus `onboardingDraft` (that's pre-identity, so it lives on the
// store, not on any one profile) plus a stable `id` and a non-null Identity.
export type IdentityProfile = {
  id: string;
  identity: Identity;
  journalEntries: JournalEntry[];
  calendarEntries: CalendarEntry[];
  futureSelfLetters: FutureSelfLetter[];
  futureSelfVideos: FutureSelfVideo[];
  goals: Goal[];
  logEntries: LogEntry[];
  albums: Album[];
  limitedBeliefs: LimitedBelief[];
  habitReprograms: HabitReprogram[];
  habitCheckIns: HabitCheckIn[];
  quickNotes: QuickNote[];
  identitySessions: IdentitySession[];
  appOpens: string[];
  // Absent on data saved before Recently Deleted existed.
  recentlyDeleted?: DeletedItem[];
};

export function emptyIdentityProfile(id: string, identity: Identity): IdentityProfile {
  return {
    id,
    identity,
    journalEntries: [],
    calendarEntries: [],
    futureSelfLetters: [],
    futureSelfVideos: [],
    goals: [],
    logEntries: [],
    albums: [],
    limitedBeliefs: [],
    habitReprograms: [],
    habitCheckIns: [],
    quickNotes: [],
    identitySessions: [],
    appOpens: [],
  };
}

// The actual shape persisted to disk and covered by cloud/file backups —
// every identity's data, plus which one is currently active. AppData (above)
// is a view computed from this, not what's stored.
export type AppStore = {
  onboardingDraft: OnboardingDraft | null;
  activeIdentityId: string | null;
  profiles: IdentityProfile[];
};

export const emptyAppStore: AppStore = {
  onboardingDraft: null,
  activeIdentityId: null,
  profiles: [],
};
