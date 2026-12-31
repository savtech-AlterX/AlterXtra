import { Ionicons } from '@expo/vector-icons';

export type Archetype = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** Shown under the name while this identity is selected. */
  tagline: string;
};

// For an identity the user typed in themselves, which has no icon of its own.
export const CUSTOM_ARCHETYPE_ICON: Archetype['icon'] = 'person';

export function archetypeIcon(label: string): Archetype['icon'] {
  return archetypes.find((a) => a.label === label)?.icon ?? CUSTOM_ARCHETYPE_ICON;
}

export const archetypes: Archetype[] = [
  // Career & business
  { id: 'world-champion', label: 'World Champion', icon: 'trophy', tagline: 'Train. Compete. Win.' },
  { id: 'entrepreneur', label: 'Entrepreneur', icon: 'briefcase', tagline: 'Spot. Build. Grow.' },
  { id: 'ceo', label: 'CEO', icon: 'business', tagline: 'Lead. Decide. Scale.' },
  { id: 'startup-founder', label: 'Startup Founder', icon: 'rocket', tagline: 'Dream. Launch. Adapt.' },
  { id: 'investor', label: 'Investor', icon: 'trending-up', tagline: 'Study. Commit. Compound.' },
  { id: 'freelancer', label: 'Freelancer', icon: 'laptop', tagline: 'Pitch. Create. Deliver.' },
  { id: 'sales-closer', label: 'Sales Closer', icon: 'cash', tagline: 'Listen. Connect. Close.' },
  { id: 'team-leader', label: 'Team Leader', icon: 'people', tagline: 'Guide. Support. Unite.' },
  { id: 'negotiator', label: 'Negotiator', icon: 'chatbubbles', tagline: 'Prepare. Listen. Agree.' },

  // Fitness & health
  { id: 'pro-athlete', label: 'Pro Athlete', icon: 'fitness', tagline: 'Train. Recover. Perform.' },
  { id: 'bodybuilder', label: 'Bodybuilder', icon: 'barbell', tagline: 'Lift. Eat. Grow.' },
  { id: 'runner', label: 'Runner', icon: 'walk', tagline: 'Pace. Push. Finish.' },
  { id: 'yogi', label: 'Yogi', icon: 'flower', tagline: 'Breathe. Stretch. Flow.' },
  { id: 'martial-artist', label: 'Martial Artist', icon: 'shield', tagline: 'Focus. Respect. Strike.' },
  { id: 'morning-person', label: 'Morning Person', icon: 'sunny', tagline: 'Rise. Move. Shine.' },

  // Creative
  { id: 'artist', label: 'Artist', icon: 'color-palette', tagline: 'See. Feel. Create.' },
  { id: 'writer', label: 'Writer', icon: 'create', tagline: 'Think. Draft. Refine.' },
  { id: 'musician', label: 'Musician', icon: 'musical-notes', tagline: 'Listen. Practice. Play.' },
  { id: 'filmmaker', label: 'Filmmaker', icon: 'film', tagline: 'Frame. Shoot. Tell.' },
  { id: 'photographer', label: 'Photographer', icon: 'camera', tagline: 'Notice. Frame. Capture.' },
  { id: 'designer', label: 'Designer', icon: 'brush', tagline: 'Observe. Shape. Simplify.' },

  // Social & leadership
  { id: 'public-speaker', label: 'Public Speaker', icon: 'mic', tagline: 'Stand. Speak. Move.' },
  { id: 'influencer', label: 'Influencer', icon: 'megaphone', tagline: 'Share. Connect. Inspire.' },
  { id: 'mentor', label: 'Mentor', icon: 'compass', tagline: 'Listen. Teach. Lift.' },
  { id: 'community-builder', label: 'Community Builder', icon: 'people-circle', tagline: 'Gather. Welcome. Grow.' },
  { id: 'networker', label: 'Networker', icon: 'link', tagline: 'Meet. Connect. Follow up.' },

  // Mindset & philosophy
  { id: 'stoic', label: 'Stoic', icon: 'infinite', tagline: 'Accept. Endure. Act.' },
  { id: 'philosopher', label: 'Philosopher', icon: 'bulb', tagline: 'Question. Reason. Understand.' },
  { id: 'visionary', label: 'Visionary', icon: 'telescope', tagline: 'Imagine. Believe. Build.' },
  { id: 'disciplined-achiever', label: 'Disciplined Achiever', icon: 'checkmark-done', tagline: 'Plan. Commit. Complete.' },
  { id: 'resilient-survivor', label: 'Resilient Survivor', icon: 'pulse', tagline: 'Fall. Rise. Continue.' },
  { id: 'minimalist', label: 'Minimalist', icon: 'square', tagline: 'Clear. Simplify. Focus.' },

  // Lifestyle
  { id: 'traveler', label: 'Traveler', icon: 'airplane', tagline: 'Explore. Discover. Wander.' },
  { id: 'homebody', label: 'Homebody', icon: 'home', tagline: 'Rest. Nest. Recharge.' },
  { id: 'chef', label: 'Chef', icon: 'restaurant', tagline: 'Prep. Cook. Serve.' },
  { id: 'family-first', label: 'Family First', icon: 'heart', tagline: 'Love. Protect. Show up.' },
  { id: 'environmentalist', label: 'Environmentalist', icon: 'earth', tagline: 'Protect. Restore. Sustain.' },

  // Academic & technical
  { id: 'scholar', label: 'Scholar', icon: 'book', tagline: 'Read. Question. Know.' },
  { id: 'scientist', label: 'Scientist', icon: 'flask', tagline: 'Wonder. Test. Prove.' },
  { id: 'engineer', label: 'Engineer', icon: 'construct', tagline: 'Design. Build. Solve.' },
  { id: 'lifelong-learner', label: 'Lifelong Learner', icon: 'school', tagline: 'Ask. Learn. Repeat.' },
  { id: 'polyglot', label: 'Polyglot', icon: 'language', tagline: 'Listen. Speak. Connect.' },
  { id: 'maker', label: 'Maker', icon: 'hammer', tagline: 'Sketch. Build. Fix.' },
  { id: 'gamer', label: 'Gamer', icon: 'game-controller', tagline: 'Play. Learn. Level up.' },

  // Competition & wealth
  { id: 'competitor', label: 'Competitor', icon: 'medal', tagline: 'Prepare. Challenge. Win.' },
  { id: 'saver', label: 'Saver', icon: 'wallet', tagline: 'Plan. Save. Secure.' },
  { id: 'philanthropist', label: 'Philanthropist', icon: 'gift', tagline: 'Give. Serve. Uplift.' },
];
