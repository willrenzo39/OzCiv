# Maintaining OzCiv: issues and pull requests

How the maintainer (Renzo, working with Claude Code) handles incoming issues and pull requests. It starts manual and adds automation only when the volume justifies it. Merging always stays with Renzo.

## Now: on demand

Open a Claude Code session in this repo and ask, for example, "triage new issues" or "review PR #5". Claude reads and comments through the `gh` CLI. Anything posted publicly (a comment, a label, a close) is shown to Renzo first.

Pull requests opened from a Claude Code session can be watched by the desktop app, which wakes the session when a check fails, a review comment arrives or a merge conflict appears.

## Later: when to automate

Set these up once requests arrive faster than an occasional session can handle. A rough trigger is more than about five new issues or PRs a week, or one waiting longer than a week for a first reply.

| Step | What it does | Cost |
|---|---|---|
| 1. Weekly routine | A scheduled Claude Code routine (`schedule` skill) that summarises the new issues and PRs every week, suggests labels and replies, and posts nothing without approval | Small: one short run a week |
| 2. PR monitoring | The desktop app watches each open PR, and Auto-fix handles failing checks and merge conflicts | Per PR, only while it is open |
| 3. Claude GitHub app | Answers `@claude` mentions on issues and PRs | Per mention; it needs the app installed on the repo and its settings agreed first |

Add one step at a time, in this order, and say what it is expected to cost before turning it on.
