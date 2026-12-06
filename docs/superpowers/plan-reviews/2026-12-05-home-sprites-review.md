# Plan review: home page sprites

Plan: `docs/superpowers/plans/2026-12-05-home-sprites.md`
Spec: `docs/superpowers/specs/2026-12-05-home-sprites-design.md`
Gate: overall at least 85, every dimension at least 80, no blocking violation, no ungradable
dimension.

## Round 1 (2026-12-05): PASS

Full council, six graders (the plan has two standard-tier tasks). Overall **88**. Structural
pre-pass: no finding. No score reached 90 except D3, whose skeptic pass found no miss.

| Dimension | Weight | Grader | Skeptic misses | Final |
|---|---|---|---|---|
| D1 Task decomposition & ordering | 15 | 86 | 0 | 86 |
| D2 Verifiability | 20 | 89 | 0 | 89 |
| D3 Spec fidelity & traceability | 20 | 92 | 0 | 92 |
| D4 Concreteness | 15 | 88 | 0 | 88 |
| D5 Risk & reversibility | 15 | 85 | 0 | 85 |
| D6 Consistency & completeness | 15 | 86 | 0 | 86 |

No blocking violation. The plan is executed as it passed. The minor findings are handled as
notes for the executor:

- **Where the PNG files come from** (raised twice, as a question for the owner). They were
  converted in the session from the six Aseprite files the owner supplied, before the plan was
  written, and are already in `public/sprites/`. The owner approved which file goes where:
  `Me` → `player.png`, `calendar-assistant` → `calendar-assistant.png`, `CMUX-WORK` →
  `cmux-work.png`, `Room-Planner` → `room-planner.png`, `Drills` → `drills.png`,
  `Internal-Finance-tool` → `internal-finance-tool.png`. The fingerprint check in Setup is the
  gate. Nothing is left for the owner to decide.
- **This report** is the plan-review file that Setup commits; it is written before Setup runs.
- **Task 1 fail-first run:** the file-size test must fail on an assertion (the seven expected
  paths were not all found on the page), not on a thrown error.
- **Task 1 is not split** into template edits and quest entries; the review of one commit
  covers both.
- **Task 2, 320px test:** the featured column is 276px wide at a 320px viewport (measured in
  chromium, firefox and webkit on a trial copy of the page), so the 256px image fits.
- **Task 2 fail proof, if interrupted:** run `git checkout -- public/index.html` before
  anything else. Task 1 is committed first, so that restores the right page.
- **Task 3:** the review also reads the two docs changes against the plan's exact text, not
  only the line counts.
- **Unchanged card order, text, links and header count** are proved by the `11 11` line count
  on `public/index.html` together with the existing tests, which still pass.
- **Release:** the merge-commit style and the script-error check are the plan's additions, not
  the spec's. The live page checked after the deploy is `https://frankiesoltero.com/`, loaded
  in a headless browser: each of the seven images is `complete` with its natural width (60 for
  the player sprite, 64 for the rest), and the console holds no error. If that check fails,
  the executor stops and proposes the revert in "Rollback" to the owner. Before the merge, the
  way back is to close the pull request.
