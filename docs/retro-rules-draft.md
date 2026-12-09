# Retro rules: a draft for Renzo to review

On 2026-12-07 Renzo approved 55 entries of `docs/retro.md` and dropped 16. Many of the approved entries say the same thing from a different session, so they are gathered here into 26 rules.

**All 26 rules are in force.** Renzo ruled on each one, in five groups, on 2026-12-07 and 2026-12-08. He adopted them all, rules 4 and 9 with a change of wording. Each rule below carries its ruling and the file it was written into. None went into this project's `CLAUDE.md`.

The files are outside this repository, under `~/.claude/`. Each one that existed has a copy from before the edit beside it, named `<file>.bak-2026-12-08`:

- `skills/ship-loop/READINESS.md` (new, so it has no copy): rules 1 to 10, 11b, 12 to 15 and 20.
- `skills/ship-loop/SKILL.md`: rules 16 to 19, 21 and 23, and the checklist line that points to `READINESS.md`.
- `CLAUDE.md`: rules 22 and 25.
- `commands/handoff.md`: rule 25's figure in the hand-off.
- `commands/pre-deploy.md`: rule 11a.
- `skills/renzo-testing/SKILL.md`: rule 24.

Section D's two chores, on 2026-12-08: the fixture's ticket is cut and not built; the skill repair is written, on Renzo's yes, and not yet seen loaded.

How to read a rule: the paragraph in bold under the heading is the wording in force. "Goes to" is the file it would be written into. "From" is the retro entries it replaces, by their date and name in `docs/retro.md`.

The numbers are kept from the first draft, so 11 is now 11a and 11b, 23 holds a different rule, 25 is new, and 20 sits in section A out of order.

## Where the checklist lines would go

The `ship-loop` readiness checklist has 11 lines today. Adding the lines of section A to it would more than double it, and half of them matter only to some tickets. So they would go into a new file beside the skill, `READINESS.md`, grouped by the kind of ticket, and the checklist would get one line that points to it:

| Group in `READINESS.md` | Rules |
|---|---|
| Every ticket | 1, 2, 4, 5, 8, 13, 14, 20 |
| A ticket that changes what a visitor sees | 6, 7, 9, 10, 12 |
| A ticket that handles data or names a figure | 3, 11b, 15 |

Rule 23 is the exception: it is a clause added to a line the checklist already has.

---

## A. Lines for a ticket's readiness

A ticket is not ready for a build session until these hold.

### 1. Every promise has a check

**Each thing the plan says the build will do, or will not do, and each line of the plan's acceptance section, is mapped to a named acceptance row of a ticket, or is marked out of scope with Renzo's name.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-11-28, session 2.1, "every check passed and the borders were wrong"; 2026-12-04, Fable's check of 5.2d.
- The case: a grid passed 136 tests while the Northern Territory's borders were drawn 150 km out, because "away from the cities nothing moves" had no metric.

### 2. Each check can fail

**Each check in a ticket names an input that must make it fail, and takes its expected value from somewhere other than the code under test. A test added in review is run once against a planted fault before it counts. A search whose pass is "no lines found" ships with a self-test that each pattern matches a sample.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-11-28, session 3.1a, "checks that could not fail"; 2026-12-03, session 5.2c; 2026-12-05, session 6.1c.
- The case: "the shares sum to 1" passes on half a file. The same fault came back in five later sessions.

### 3. Run what will be frozen on the real data

**Every formula, threshold, worked example and public sentence with a placeholder is run, or filled, for every case it will meet, and its lowest and highest outputs are read, before it is frozen or a ticket points at it.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that handles data or names a figure.
- From: 2026-11-29, ship-loop, after session 3.2; 2026-11-29, ship-loop, after the 3.3 readiness pass; 2026-12-02, the Phase 5 readiness pass.
- The cases: a margin that divided by zero; "0.00 people live on each square kilometre here"; "the highest" naming the second lowest of 340 regions.

### 4. Measured, not carried

**Figures a ticket depends on are measured from the data on disk, not carried over from the plan. Every number in an acceptance row was printed by a script in that session. Every page a ticket's rows must cite has been opened with the project's own client, and a refusal has a written route.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.** The second sentence is stated positively, on his yes; the wording above is the one in force.
- Goes to: `READINESS.md`, every ticket.
- From: 2026-11-28, ship-loop retrofit, readiness check before session 2.1; 2026-11-30, the 4.2 readiness pass; 2026-11-29, session 3.1b, "the readiness pass never opened the pages the rows cite".

### 5. A ticket lists the earlier tests and pictures it touches

**A ticket names the earlier tests and pictures its change reaches: tests that count rows it adds, that depend on a size it changes, or whose pointer paths cross an element it adds, and the pictures expected to change. The builder runs those specs before the full finish line.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-11-30, session 3.3e; 2026-12-01, session 4.2d; 2026-12-01, session 4.2f, the chip row; 2026-12-04, session 5.3c; 2026-12-06, session 6.3a-4; 2026-12-06, session 6.3a-3.

### 6. Layouts and text are checked at their edges

**A ticket with a layout names the window sizes its acceptance is checked at, including the width just either side of each breakpoint. A ticket that sizes, clips or scrolls a box around text has one row run with the text made wider; that row is also run under a second font, and records the face the browser used. No row asserts a size in px that depends on a font.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that changes what a visitor sees.
- From: 2026-11-28, session 4.1, "two layouts, checked at two sizes"; 2026-12-05, the Phase 5 → 6 gate; 2026-12-05, session 6.1a, CI's failure on pull request 56 (second half); 2026-12-03, planning session, 5.1e to 5.1f (first half).
- Why the row records the face: asking for a font is not the same as getting it. This PC drew the names in a narrower face than the one asked for, so a row passed here and failed in CI.

### 7. One performance rule

**A performance ruling gates what the visitor sees (the gap between frames, not the callback's time), names its statistic and the worst case it must hold on, and says whether the run starts warm or cold and whether it has a graphics card. An animation shorter than 30 frames is judged on its longest frame.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that changes what a visitor sees.
- From: 2026-12-01, Fable's check of session 4.2b; 2026-12-01, session 4.2c; 2026-12-01, Fable's check of session 4.2d; 2026-12-02, session 5.1d (second half).

### 8. A measure names its tool

**Every target in a plan's verification table names the command that measures it, and a target with no command is listed as unmeasured in every hand-off until it has one. A ruling that rests on a measured number names the tool and the line it was measured on. A ruling on a tool's score is not written until that tool has been run. A prototype's measure asserts the same quantities as the acceptance row it stands for.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-12-05, session 6.0, Phase 6's readiness pass; 2026-12-05, session 6.0, Lighthouse's own reading; 2026-12-05, session 6.1a, CI's failure on pull request 56 (first half).

### 9. Interruptions and combinations

**A ticket that adds a movement or a state (an animation, a drag, a second selection) names what interrupts it, with a row for each: a new selection, a change of layout, the visitor's own gesture, a resize, a drag cut short, the focus inside what goes away. A ticket that adds a new way in (a second way to select, another thing `Esc` closes) has a row that uses it together with each existing one.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.** "A new rung for `Esc`" became "another thing `Esc` closes", on his yes; the wording above is the one in force.
- Goes to: `READINESS.md`, a ticket that changes what a visitor sees.
- From: 2026-12-02, sessions 5.1b, 5.1c, 5.1d (first half) and 5.1e; 2026-12-03, sessions 5.1f and 5.2b.
- The case: six tickets in a row passed every acceptance row, and review then found a fault no row reached. Each fault was an interruption or a combination.

### 10. Touch

**A ruling that opens anything over the page says how it closes by touch alone, with a target of at least the project's minimum target size or a tap outside, and has a row for it. A ticket that changes how touch scrolls, pans or taps names a check on a real phone as a gate before its pull request is opened.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that changes what a visitor sees.
- From: 2026-12-01, Renzo's phone check of 4.2e, and ticket 4.2f; 2026-12-01, Renzo's check of the merged 4.2f, and ticket 4.2g.
- OzCiv's minimum target size is 36 px. The first draft wrote that number into the rule; another project sets its own.

### 11a. Other engines

**Before a gate that ships to the public, the end-to-end suite is run once in WebKit and once in Firefox, and every failure is written into the hand-off as fixed, ticketed or accepted.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/commands/pre-deploy.md`, as section 7, "Other Engines", with a matching block in the report.**
- Goes to: the `/pre-deploy` checklist (`~/.claude/commands/pre-deploy.md`). It is a line for a gate, not for a ticket.
- From: 2026-12-06, session 6.2, the audit.

### 11b. A figure's name

**A ticket that names a figure to a visitor checks the name, not only the number, against the publisher's figure of that name.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that handles data or names a figure.
- From: 2026-12-06, session 6.2, the audit.

### 12. What a sample must cover

**A ticket that generates one page or picture per data row names its sample by the data's extremes: the longest value of each string that is set on one line. One acceptance row reads all of them. A ticket that builds a page as HTML has one picture of it with JavaScript off at the phone's size, and a picture list names the states it does not show.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that changes what a visitor sees.
- From: 2026-12-04, Fable's check of 5.2c; 2026-12-04, session 5.3, the fidelity pass.

### 13. Every count states its rule

**A limit or a count in a ticket gives its rule in the same sentence (what a link counts as, raw bytes or gzip, how a number rounds) and one worked example on each side of every threshold. A table a checker will read fixes each cell's form. The script that counts or scans ships with the ticket, so builder and checker run the same one.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-12-07, Fable's check of session 6.4; 2026-12-02, session 5.1a; 2026-12-06, session 6.4.

### 14. Generators and long runs

**A ticket that runs a generator lists what the generator adds (dependencies, flags, network calls) and checks it against the approved list before the first commit. A ticket whose finish line has a long run on real data names a short one to run first: the smallest size, no pictures.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket.
- From: 2026-11-28, session 1.1, scaffold: template defaults; 2026-11-28, sessions 2.1 and 2.1b, "failures that only real data shows".

### 15. Licences

**A licence check that a ruling defers is made before the layer it covers goes public, and the hand-off carries it with a date until it is.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, a ticket that handles data or names a figure.
- From: 2026-11-28, session 1.2, "licence checks that a script cannot do"; 2026-12-07, loose ends before the launch post.
- A project rule, not for the skill: "a source ships only if its licence lets anyone reuse the derived data, commercially included; an exception is named in the decision record." It is already in force here as `docs/decisions/0011-data-licence-rule.md`, accepted 2026-12-07. Another project makes its own licence rule.

### 20. Edits under `.claude/` name their session

**A ticket that edits anything under `.claude/` names the session that applies that edit (the planning session or Renzo), and the build session leaves that row to it.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/READINESS.md`.**
- Goes to: `READINESS.md`, every ticket. It is a rule for a ticket, so it moved here from section B.
- From: 2026-12-06, session 6.3a-1.
- The folder name stays in the wording. `.claude/` has the same name in every project, so it is the exact thing for a ticket to look for. Here a hook stops a build session from editing it.

### 23. A skill a ticket names has been loaded

**Before a ticket or a plan names a skill, load it once in this environment and confirm that each skill, command and path it calls exists.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/SKILL.md`, as a clause on the checklist's line about packages, versions and tools.**
- Goes to: the `ship-loop` checklist itself, as a clause on its last line, which already asks that any package, version or tool a ticket names was checked.
- From: 2026-11-28, session 1.0, ratify decisions.
- The case: `grill-with-docs` called a `grilling` skill that is not installed, and the session found out in the middle of the interview.
- This replaces the first draft's rule 23, "fix the `grill-with-docs` skill". That repair is a chore, listed in section D.

---

## B. Rules for a session

For the builder or the planning session, whatever the ticket.

### 16. Freeze the code before a background finish line

**Freeze the code before starting a finish line in the background; any edit after that restarts it.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/SKILL.md`, stage 3, "During".**
- Goes to: `ship-loop`, stage 3, "During".
- From: 2026-11-29, session 3.3b.

### 17. Reviews that cannot stall, and findings that are checked

**In an unattended session, review subagents get read tools only, so none can block on a prompt. Each reviewer verifies its findings against the code before reporting, so the hand-off lists findings already checked, not leads.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/SKILL.md`, stage 3, "During".**
- Goes to: `ship-loop`, stage 3, "During".
- From: 2026-11-29, session 3.3c; 2026-12-04, session 5.2d.

### 18. Scripted edits

**After any scripted edit, assert the replacement happened by counting the matches. Edits that hold backslashes go through the Write or Edit tools, never an inline script.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/SKILL.md`, stage 3, "During".**
- Goes to: `ship-loop`, stage 3, "During".
- From: 2026-11-29, session 3.3a; 2026-12-06, session 6.3a-2 (second half).

### 19. An unsteady test gets a timeline first

**Before fixing an unsteady test, log a timeline of the events it counts from one failing run, and write that into the hand-off as the race.**

- **Ruling: in force (Renzo, 2026-12-07), `~/.claude/skills/ship-loop/SKILL.md`, stage 3, "During".**
- Goes to: `ship-loop`, stage 3, "During".
- From: 2026-12-05, session 6.1b.

### 21. The planning session's own habits

**Before answering Renzo about what the product says or lacks, grep the source for the words; a recalled reading is not a source. A fix sent back to a build names what to assert, never a measured number. A check script reads the product's own constants from the source and does not restate them.**

- **Ruling: in force (Renzo, 2026-12-08), `~/.claude/skills/ship-loop/SKILL.md`, stage 4, "Do".**
- Goes to: `ship-loop`, stage 4, "Do".
- From: 2026-12-06, session 6.3a-6; 2026-12-03, planning session, 5.1e to 5.1f.
- "The product", not "the site", because the skill serves projects that are not sites. "Renzo" stays, because the skill and the global `CLAUDE.md` name him throughout.

### 25. Hand off at half the context

**At each task boundary, read the context figure from the session's own gauge. At 50% used, stop and hand off; the hand-off states the figure.**

- **Ruling: in force (Renzo, 2026-12-08), `~/.claude/CLAUDE.md`, "Context & Handoffs", and `~/.claude/commands/handoff.md`, step 2, Status.** With it, on his yes: the countdown line in the global file now says the countdown is not the gauge when the window is smaller, and "Fable sessions too" under Long view is folded into the reworded line and removed.
- Goes to: the global `CLAUDE.md`, "Context & Handoffs", as a rewording of the line already there, and the `/handoff` command, which would write the figure into `HANDOFF.md`. No third copy of the rule.
- From: 2026-11-28, session 4.1, visual direction, and the same session's "two layouts, checked at two sizes". Both say the session ran to about 67% of its context. Neither entry's rule change covered it.
- The bare rule was already written twice when session 4.1 broke it: in the global `CLAUDE.md` and in `docs/PHASES.md` §1. Neither said when to look, and nothing recorded that anyone had. The moment and the figure in the hand-off are what this rule adds.
- Checked on 2026-12-07: the limit is 50%. The status line flags a hand-off at 50% and again at 65% (`~/.claude/hooks/statusline.cjs`). It was 40% until 2026-10-03. `~/.claude/docs/PHASE1-EVAL-SET.md` still says 40% and is out of date.
- Why "the session's own gauge": the percentage is a share of the session's window, and the window is not always the model's. On 2026-12-07 the planning session's window was 400K (the app's Context panel, and `get_usage`), while the token countdown the model sees ran down from 1M. The session read the countdown, took 360K used for 36%, and was compacted at 92% of its real window. Renzo's screenshot of the panel is what showed it.

---

## C. Lines for other files

### 22. One line in the global `CLAUDE.md`

**Every research or fetch brief carries: "Identify yourself honestly. If a host refuses, report it and stop."**

- **Ruling: in force (Renzo, 2026-12-08), `~/.claude/CLAUDE.md`, "Git & Safety".**
- Goes to: the global `CLAUDE.md`.
- From: 2026-11-28, planning session, plan and architecture.
- This project already has it as `docs/decisions/0010-honest-client.md`.

### 24. Tests cannot reach the network

**The test suite has one fixture that fails any real network call.**

- **Ruling: in force (Renzo, 2026-12-08), `~/.claude/skills/renzo-testing/SKILL.md`, "Mock Strategy".**
- Goes to: the `renzo-testing` skill. The file's path is the project's to choose, so the wording does not name one.
- From: 2026-11-28, session 1.2, "a test reached the network".
- This project's own fixture is a chore, listed in section D.

---

## D. Chores, not rules

Two pieces of work that the retro approved and that no rule above does. Renzo's word to start both was given on 2026-12-08. Each one's state is in its own line.

- **Repair the `grill-with-docs` skill.** It runs the interview itself, or points to `grill-me`, and takes the glossary and decision paths from the project. Checked on 2026-12-07: it still calls a `grilling` skill that is not installed, and still writes to `CONTEXT.md` and `docs/adr/`. From: 2026-11-28, session 1.0, ratify decisions.
  - **State (2026-12-08): written, on Renzo's yes of that date.** `grill-me` had the same fault: its whole body was a call to `grilling`. That skill was moved to `~/.claude/skills-archive/grilling/` on 2026-08-23, with fourteen others that nobody had called by name. The repair puts the interview's text back into `grill-me`, word for word from the archived copy; points `grill-with-docs` at `grill-me`; and has `grill-with-docs` use the glossary and the decision folder the project already has, with `ship-loop`'s defaults in a project that has neither. Four files changed under `~/.claude/skills/`, each with a `.bak-2026-12-08` copy beside it: `grill-me/SKILL.md`, and `SKILL.md`, `CONTEXT-FORMAT.md` and `ADR-FORMAT.md` in `grill-with-docs/`.
  - **Not verified:** the session that wrote it loaded both skills and was served the text from before the edit, so the new text has not been seen loaded. On disk, neither skill calls `grilling`, and everything they name exists.
  - **Verified (2026-12-09): the new text is served.** A fresh planning session loaded each skill once with the Skill tool and started no interview. `grill-me` was served opening "Interview the user relentlessly until you reach a shared understanding", with the rounds and the frontier in its own body and no call to `grilling`. `grill-with-docs` was served opening "Run a grilling session: call the Skill tool with "grill-me"", and tells the session to use the glossary and the decision folder the repo already has. The two files it points at, `CONTEXT-FORMAT.md` and `ADR-FORMAT.md`, are in its folder. Still not done: neither skill has run a whole interview since the repair.
- **Build this project's network fixture.** One autouse fixture in `scripts/tests/conftest.py` makes any real network connection fail the test. A code change, approved to be built after the launch. `scripts/tests/conftest.py` does not exist yet. From: 2026-11-28, session 1.2, "a test reached the network".
  - **State (2026-12-08): ticket cut, not built.** It is "Later ticket L2" in `docs/PHASES.md`. Measured for the ticket: no test opens a connection today, and all 604 pass under a prototype of the fixture.
  - **State (2026-12-09): built and merged** (pull request 79, `b31aa83`). `scripts/tests/conftest.py` holds the fixture, `no_network`.

---

## What was dropped, and why

Sixteen entries, each marked in `docs/retro.md` with its reason. Six were too narrow to keep as a rule, six are covered by a rule above, two went with the processor sample before Lighthouse (a code change, and the sample was refused twice), one is done by CI (the finish line in a fresh clone), and one was superseded by a later entry. Their lessons stay in the retro as written.

## The names used in `docs/retro.md`

An approved entry that was folded into another says so by a short name. Each name is one of the rules above.

| Name in the retro | Rule here |
|---|---|
| "every promise in the plan has a check" | 1 |
| "each check can fail" | 2 |
| "run what will be frozen on the real data" | 3 |
| "a ticket lists the earlier tests and pictures it touches" | 5 |
| "text rows hold in a wider font" | 6 |
| "one performance rule" | 7 |
| "a ruling names its tool" | 8 |
| "a movement or state names what interrupts it" | 9 |
| "a new way in is tried with each existing one" | 9 |
| "every count states its rule" | 13 |
