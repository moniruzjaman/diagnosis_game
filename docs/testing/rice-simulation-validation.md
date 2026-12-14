# Rice simulation validation and reference matrix

## Scope

This checklist validates the six educational rice cases in `games/diagnosis/game/index.html`: bacterial leaf blight (BLB), rice blast, sheath rot, sheath blight, brown planthopper (BPH), and stem borer.

The illustrated stages are **conceptual teaching sequences**, not a claim that infection advances at a fixed speed or that every plant follows an identical timeline. The simulation is not a field diagnosis, economic-threshold tool, or pesticide recommendation engine.

## Regression checks

Run:

```sh
npm run test:game
npm run build
```

The game test must fail when any of these regressions is introduced:

| Failure mode | Expected check |
| --- | --- |
| Public game copy drifts from source | Exact source/public HTML parity |
| A case is removed or its ID changes | Exact six-case inventory |
| A case has no dedicated progression | Exact progression-key inventory; no silent fallback |
| A stage is missing or incomplete | Four stages per case; non-empty title, detail, and voice |
| Sheath rot and sheath blight are conflated | Separate progression data and distinct first-affected sheath positions |
| Inline JavaScript becomes invalid | JavaScript syntax compilation |
| Simulation timer is not cleaned up | Timer cleanup assertion |
| Simulation runs past its final stage | Final-stage stop assertion |
| Core learning UI disappears | Bangla, visible symptom, audio, diagnosis, management, and report markers |

## Disease and pest reference matrix

These references support review of the diagnostic cues. They do not imply that the illustrations are photographs or that one symptom alone confirms a diagnosis.

| Case | Key field cue to preserve | Important distinction | Reference |
| --- | --- | --- | --- |
| Bacterial leaf blight (BLB) | Yellowing/blighting can begin at leaf tips or margins and progress along the blade | Distinguish from fungal leaf spots; inspect field pattern and crop history | [IRRI rice diseases index](https://www.knowledgebank.irri.org/step-by-step-production/growth/pests-and-diseases/diseases); [Sri Lanka DOA diagnostic guidance](https://doa.gov.lk/rrdi_ricediseases_diagnose/) |
| Rice blast | Spindle-shaped leaf lesions with pointed ends, brown margins and ashy centres; node/neck infection is a different plant-part presentation | Leaf blast is not the same visual presentation as neck/node blast | [Sri Lanka DOA — Rice blast](https://doa.gov.lk/rrdi_ricediseases_riceblast/) |
| Sheath rot | Uppermost leaf sheath enclosing the young panicle at boot stage; irregular gray/light-brown lesions; panicle may emerge partially or rot | Starts on the upper boot sheath, not the lower sheath near water level | [Sri Lanka DOA — Sheath rot](https://doa.gov.lk/rrdi_ricediseases_sheathrot/); [TNAU — Sheath rot](https://www.agritech.tnau.ac.in/crop_protection/rice_diseases/rice_5.html) |
| Sheath blight | Oval/ellipsoidal greenish-gray lesions initially near soil/water level; can spread upward and to neighbouring tillers | Starts low on the plant; do not reuse the sheath-rot upper-sheath sequence | [IRRI — Sheath blight](https://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/sheath-blight); [Sri Lanka DOA — Sheath blight](https://doa.gov.lk/rrdi_ricediseases_sheathblight/) |
| Brown planthopper (BPH) | Hoppers cluster near the plant base; heavy feeding can cause yellow-orange plants and hopperburn | Confirm insects at the base; yellowing alone is not sufficient | [IRRI — Safeguarding Plant Health for Sustainable Rice](https://ricetoday.irri.org/wp-content/uploads/2025/05/Safeguarding-Plant-Health-for-Sustainable-Rice-V2.pdf) |
| Stem borer | Deadheart in vegetative growth; whitehead/empty panicle at reproductive stage | Stage-specific damage signs; inspect tillers and panicles rather than diagnosing from whiteness alone | [ICAR-NBAIR — Rice pest details](https://databases.nbair.res.in/rice/pest_description.php?user_id=1); [IRRI — Safeguarding Plant Health for Sustainable Rice](https://ricetoday.irri.org/wp-content/uploads/2025/05/Safeguarding-Plant-Health-for-Sustainable-Rice-V2.pdf) |

## Diagnostic caution

Symptoms overlap. A responsible field workflow combines field history, distribution of affected plants, crop growth stage, whole-plant inspection, and expert review where uncertainty remains. Sri Lanka Department of Agriculture diagnostic guidance recommends a holistic investigation rather than treating a single symptom as conclusive.

Do not add chemical rates, product names, or spray schedules to this game based only on these references. Any future management advice must be localized to Bangladesh, checked against current DAE registration and label directions, and reviewed independently.

## Manual QA still required

Automated checks cannot prove that the game is visually usable on a phone or that a particular browser exposes a Bangla voice. Before release, manually verify:

- Android narrow viewport and desktop layout.
- Stage buttons, previous/next, play/pause, and stopping at the last stage.
- Bangla speech availability and graceful behavior when speech synthesis is unavailable.
- Navigation away from a running simulation and back again.
- SVG illustrations are visible and do not overflow.
- Keyboard focus and reduced-motion behavior.

Record browser/device and outcome in the PR review. Do not mark these manual checks complete based only on CI or a deployment status.


## ECC reference-readiness scope disposition

The ECC hosted reference-set evaluator is a generic repository-family audit. This project is a static educational rice simulation, not an AI agent platform. The evidence applicable to this project is:

| ECC area | Project disposition | Evidence |
| --- | --- | --- |
| Game-specific reference/golden set | Present | `reference-sets/rice-simulation-golden.json` and `reference-sets/manifest.json`; consumed by the game regression test |
| RAG/evaluator comparison | Not applicable as RAG | No retrieval, ranking, embedding, or model evaluator exists in this repository; the game uses deterministic symptom cues |
| CI failure-mode evidence | Present | `tests/fixtures/ci-failure-modes.json`, `docs/ci/failure-modes.md`, and CI failure-log artifact upload |
| Deep analyzer corpus | Not applicable | No analyzer subsystem exists in this game repository |
| PR salvage/review corpus | Not applicable | This application does not automate pull-request triage or salvage |
| Discussion triage corpus | Not applicable | This application does not classify GitHub discussions |
| Harness compatibility | Not applicable | This application does not ship agent harnesses or adapters |
| Security scanner corpus | Not applicable to game content | No security scanner or security-sensitive application behavior is changed here; workflow token scope is read-only and checked in CI |

The ECC aggregate score is therefore not treated as a release target for unrelated capabilities. Missing categories above are explicitly out of scope, not silently claimed as passed. The game-specific reference set and CI failure-mode evidence are maintained and tested.
