// SessionStart hook: if GitHub has issues or PRs opened since the last /triage, say so.
// Silent (exit 0, no output) when gh is missing, the repo has no GitHub remote, or nothing is new.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const stateFile = fileURLToPath(
  new URL("../triage-state.json", import.meta.url),
);

function lastRun() {
  try {
    const value = JSON.parse(readFileSync(stateFile, "utf8")).lastRun;
    const time = Date.parse(value);
    return Number.isNaN(time) ? 0 : time;
  } catch {
    return 0;
  }
}

function newSince(kind, since) {
  const out = execFileSync(
    "gh",
    [
      kind,
      "list",
      "--state",
      "open",
      "--json",
      "number,createdAt",
      "--limit",
      "100",
    ],
    {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 8000,
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  return JSON.parse(out).filter((item) => Date.parse(item.createdAt) > since)
    .length;
}

try {
  const since = lastRun();
  const issues = newSince("issue", since);
  const prs = newSince("pr", since);
  if (issues + prs > 0) {
    const what = [
      issues
        ? `${issues >= 100 ? "100+" : issues} new issue${issues === 1 ? "" : "s"}`
        : "",
      prs
        ? `${prs >= 100 ? "100+" : prs} new pull request${prs === 1 ? "" : "s"}`
        : "",
    ]
      .filter(Boolean)
      .join(" and ");
    const message = `OzCiv on GitHub: ${what} since the last /triage. Run /triage to go through them.`;
    console.log(
      JSON.stringify({
        systemMessage: message,
        hookSpecificOutput: {
          hookEventName: "SessionStart",
          additionalContext: `${message} Mention this to Renzo once at the start of your first reply.`,
        },
      }),
    );
  }
} catch {
  // No gh, no remote, offline or rate-limited: stay quiet rather than block the session.
}
