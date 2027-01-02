# Maintaining OzCiv: issues and pull requests

How the maintainer (Renzo, working with Claude Code) handles incoming issues and pull requests. It starts manual and adds automation only when the volume justifies it. Merging always stays with Renzo.

## Now: on demand

Run `/triage` in a Claude Code session in this repo. It goes through every issue and PR opened since the last run, checks each one (data corrections against their sources, bugs against `main`, ideas against the plan, PRs against the review rules), and drafts replies. `/triage 12` looks at a single item. Nothing is posted publicly (no comment, label or close) until Renzo says yes. The command is defined in `.claude/skills/triage/SKILL.md`.

**Reminder:** on the maintainer's machine, a start-of-session hook (`.claude/hooks/triage-reminder.mjs`, wired in the git-ignored `.claude/settings.local.json`) checks GitHub. It names the open pull requests by number and title, ten at most, whether or not `/triage` has seen them. Those that fix a security alert are marked and come first. It also counts the issues opened since the last `/triage`. It stays silent when there is neither, when there's no GitHub remote yet, or when the machine is offline. Its `gh` login must be able to read the repo's security alerts. It runs only when a session starts in this repo: to hear at other times, watch the repo on GitHub (Watch, Custom, Pull requests and Security alerts).

Pull requests opened from a Claude Code session can be watched by the desktop app, which wakes the session when a check fails, a review comment arrives or a merge conflict appears.

## Later: when to automate

Set these up once requests arrive faster than an occasional session can handle. A rough trigger is more than about five new issues or PRs a week, or one waiting longer than a week for a first reply.

| Step | What it does | Cost |
|---|---|---|
| 1. Weekly routine | A scheduled Claude Code routine (`schedule` skill) that summarises the new issues and PRs every week, suggests labels and replies, and posts nothing without approval | Small: one short run a week |
| 2. PR monitoring | The desktop app watches each open PR, and Auto-fix handles failing checks and merge conflicts | Per PR, only while it is open |
| 3. Claude GitHub app | Answers `@claude` mentions on issues and PRs | Per mention; it needs the app installed on the repo and its settings agreed first |

Add one step at a time, in this order, and say what it is expected to cost before turning it on.
