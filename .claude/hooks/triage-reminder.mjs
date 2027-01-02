// SessionStart hook: names the pull requests open on GitHub, and counts the issues opened since the
// last /triage. What it says is in triage-reminder-lib.mjs.
// Silent (exit 0, no output) when gh is missing, the repo has no GitHub remote, or there is nothing to say.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { reminder, securityPulls } from "./triage-reminder-lib.mjs";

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

// gh fills in {owner} and {repo} from the folder's remote. One question, as three asked at once
// sometimes took five seconds longer.
const QUESTION = `query($owner: String!, $repo: String!) {
  repository(owner: $owner, name: $repo) {
    issues(states: OPEN, first: 100, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes { createdAt }
    }
    pullRequests(states: OPEN, first: 100, orderBy: { field: CREATED_AT, direction: DESC }) {
      nodes { number title }
    }
    vulnerabilityAlerts(states: OPEN, first: 100) {
      nodes { dependabotUpdate { pullRequest { number } } }
    }
  }
}`;

function askGitHub() {
  const out = execFileSync(
    "gh",
    [
      ...["api", "graphql", "-f", `query=${QUESTION}`],
      ...["-F", "owner={owner}", "-F", "repo={repo}"],
    ],
    {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 8000,
      stdio: ["ignore", "pipe", "ignore"],
    },
  );
  return JSON.parse(out).data.repository;
}

try {
  const since = lastRun();
  const { issues, pullRequests, vulnerabilityAlerts } = askGitHub();
  const said = reminder({
    newIssues: issues.nodes.filter(
      (issue) => Date.parse(issue.createdAt) > since,
    ).length,
    pulls: pullRequests.nodes,
    security: securityPulls(vulnerabilityAlerts.nodes),
  });
  if (said) {
    console.log(
      JSON.stringify({
        systemMessage: said.message,
        hookSpecificOutput: {
          hookEventName: "SessionStart",
          additionalContext: said.context,
        },
      }),
    );
  }
} catch {
  // No gh, no remote, offline or rate-limited: stay quiet rather than block the session.
}
