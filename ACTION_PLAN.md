# ACTION PLAN — ALTER X.2

This is the live checklist for updating the existing Alter X app. Keep the original app and its data; Alter X.2 is an update, not a separate app.

## 1. Project setup — COMPLETE
- [x] Locate the existing GitHub repository and Expo project.
- [x] Confirm the existing app identity: `com.alterxtra.app`.
- [x] Preserve the original source in `backup/pre-alterx-2`.
- [x] Create the working branch `alterx-2-work`.
- [x] Audit the existing Home, Goals, Growth, onboarding, photo albums, and data-store code.

## 2. Implement Alter X.2 changes — IN PROGRESS
- [x] Keep the existing Home greeting, Quick Notes, membership access, Lifestyle Reprogramming, and “build your reality” copy.
- [x] Keep “ENTERING YOUR NEW LIFE” on the onboarding loading screen.
- [x] Set the installed app display name to “Alter X”.
- [x] Remove unrequested rotating Home banners to keep the screen restrained and uncluttered.
- [x] Keep Pro Athlete as an available identity archetype.
- [x] Confirm goal creation/editing, multiple goals, optional consequence, photo thumbnail viewing, Log Book, Limited Beliefs, and Growth features already exist.
- [x] Add overdue-goal CHECK OUT behaviour without deleting goal history.
- [x] Add a dedicated extend-timeline action that preserves goal progress.
- [x] Hide checked-out goals from active Goals and Home.
- [x] Add the Pro Athlete Calibration page with the requested “Why do you want to become this?” paragraph field; save the answer to the identity.
- [x] Add the Home speech-bubble “(2)” visual indicator (no bell icon).
- [ ] Connect the Home speech-bubble indicator to its intended destination; no messages/inbox route currently exists, so do not invent a destination.
- [ ] Replace the four portrait assets so the question mark forms the head/face as in the reference; retain the existing non-human mystery icon.
- [ ] Review remaining Home layout details against the original screenshots/design references.

## 3. Test the app — IN PROGRESS
- [x] Run TypeScript validation and the Jest test suite (GitHub CI passed after the goal and Pro Athlete calibration changes).
- [ ] Test goal creation, editing, completion, overdue check-out, timeline extension, and Growth counts.
- [ ] Test Home navigation, identity selection, photos, and persistence.
- [ ] Fix any regressions before creating a release build.

## 4. Build Alter X.2
- [ ] Confirm the correct Expo/Codemagic build path and signing credentials.
- [ ] Increment the iOS build number.
- [ ] Generate a signed iOS build from `alterx-2-work`.

## 5. TestFlight
- [ ] Upload the build to App Store Connect.
- [ ] Install it through TestFlight and test on iPhone.
- [ ] Resolve any issues found.

## 6. App Store submission
- [ ] Confirm the correct build and version in App Store Connect.
- [ ] Verify listing assets and required metadata.
- [ ] Submit the update for Apple review.

## 7. Publish
- [ ] Release the approved update.
- [ ] Verify the live App Store version.

**Rule:** A checkbox is only marked complete after the work has been carried out and verified.