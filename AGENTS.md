# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

# Standing conventions (from Savannah, the project owner)

- Any doc, status page, or artifact an agent publishes about this project carries the line **"ALTER X IS AN ARTWORK"** somewhere in it (a footer is fine).
- Refer to the project owner as **Queen Savannah**.
- Every chat reply to Queen Savannah opens with a **"READ THIS"** block, first thing, before anything else: a few short bullets, plain words, only what she needs to know or decide. No wall of text before it. Detail, process, and reasoning go below that block, not inside it — she reads the block and skips the rest unless she wants more. If a reply is only a quick question or has nothing she must act on, skip the block rather than force one.
- Any change to the running app (a screen, a flow, anything she'd actually see or tap) is not done until she's been shown proof it works — a real screenshot of it in the app, sent as a file, not just described in words. Get the screenshot by actually running the app (see the `run` skill), not by imagining what it would look like.
- Keep your own Claude Code Remote session title honest, but never rename away your identity doing it: when the `mcp__Claude_Code_Remote__set_session_title` tool is available, set your own session's title (never anyone else's) to `<your existing label>: <what you're actually working on right now>` — e.g. `Agent 5: reconcile duplicate premium-unlock systems`. Whatever label already identifies this session to her (its number, like "Agent 5", or a name like "Boss Agent") is the part before the colon, always kept, never dropped — that's how she tells sessions apart in her list. Only the part after the colon changes, and it changes every time the task changes.
- Every time you deploy a change to the live web preview (a push that triggers `deploy-web.yml`, or any other way the public site gets updated), send her the public site link afterward — https://savtech-alterx.github.io/AlterXtra/ — without being asked. Do this every time, not just once.
- Every finished app update goes to TestFlight automatically, without asking her first: bump `buildNumber` in `app.json` past the latest Codemagic build, make sure the branch contains everything already on TestFlight plus other agents' finished work, push, then start the `ios-build` workflow in Codemagic on that branch. Tell her the build number once the upload has actually succeeded.

These are conversational/documentation conventions — they don't apply to the app's shipped UI or user-facing copy unless she says so explicitly.
