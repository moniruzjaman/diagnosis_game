# Game CI failure-mode evidence

## CI contract

The GitHub Actions `CI / Lint and build` job runs, in order:

1. `npm ci`
2. `npm run lint`
3. `npm run build`
4. `npm run test:game`
5. `npm run test:ai`

The game regression runner is deliberately dependency-light (Node built-ins only). On a game-test failure, CI retains the command output as a workflow artifact named `game-validation-failure`. This provides the actual failing assertion and stack trace for the exact commit; it does not fabricate a passing test report.

## Failure-mode catalogue

| Failure signature | Regression guard | Likely repair |
| --- | --- | --- |
| `Vite public game copy must stay identical` | Byte-for-byte source/public parity | Copy the corrected source HTML to the public game path and rerun the test |
| `six expected rice disease/pest cases` | Golden reference-set ID inventory | Restore the intended case ID and update both case and progression mapping only when deliberately approved |
| `every case must have its own progression` | Exact progression key set | Add a dedicated progression; never silently map sheath rot to sheath blight |
| `must have exactly four progression stages` | Four-stage contract for each case | Restore the missing stage and its learner-facing detail/audio |
| `has empty title/detail/voice` | Required stage-field validation | Supply non-empty Bangla stage title, explanation, and voice text |
| `sheath rot must begin on the upper sheath` | Golden first-stage cue | Correct sheath-rot sequence to the upper boot sheath |
| `sheath blight must begin on the lower sheath` | Golden first-stage cue | Correct sheath-blight sequence to the lower sheath near soil/water level |
| `game script must exist` or JavaScript syntax error | Inline-script compilation | Repair the script syntax before publishing |
| `simulation interval must be cleared` | Timer lifecycle assertion | Clear the interval on stop, restart, and step navigation |
| `simulation must stop at its final stage` | End-state assertion | Prevent timer advancement beyond the last stage |

## Reproducing and recording a failure

Run from a clean checkout:

```sh
npm ci
npm run lint
npm run build
npm run test:game
```

For a failed GitHub Actions run, open the failed `CI / Lint and build` job, inspect the failing step, and download the `game-validation-failure` artifact. Record the commit SHA, failing assertion, and repair in the PR review. Do not copy an example stack trace and represent it as a real run.

## Scope boundary for ECC reference readiness

This repository is a focused educational rice disease/pest simulation, not an AI analyzer, RAG service, PR queue manager, public discussion triage service, multi-agent harness, or security scanner. Therefore this PR supplies relevant game-specific golden symptom references and CI failure evidence. It intentionally does not add unrelated analyzer, retrieval-ranking, PR-salvage, discussion-triage, harness-compatibility, or SBOM/SARIF corpora merely to increase a generic 7-area score. Security scanner evidence remains a repository-level concern and is not claimed by this game-specific fixture.

## Reference set maintenance

The machine-readable golden set is `tests/fixtures/rice-simulation-golden.json`. Every case must retain an independent ID, first-stage diagnostic cue, differential caution, and source URLs. Source URLs are provenance links for human review, not machine-confirmed clinical truth. Review them periodically and before changing diagnostic content.
