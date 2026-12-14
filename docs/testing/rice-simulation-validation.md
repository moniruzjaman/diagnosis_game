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


## Scientific evidence register and visual interpretation

`reference-sets/rice-disease-evidence.json` is the source-linked evidence register for the six cases. It records the scientific identity/scope, field-observable cues, differential cautions, visualization annotations, progression caveats, and source identifiers. `reference-sets/rice-simulation-golden.json` remains the compact regression fixture; it now links each case to the evidence register.

### Review status

All six cases are **source-linked; Bangladesh subject-matter expert review pending**. The institutional and university sources support the listed general signs, but the repository does not yet contain a recorded review by a named Bangladesh rice pathologist/entomologist or DAE/BARI/BRRI reviewer. Do not describe the content as scientifically certified or expert-validated until a reviewer, review date, qualifications/organization, and reviewed case scope are recorded.

### Visual evidence rules

- Each diagram is an original schematic illustration; it is not a field photograph, microscope image, histopathology, exact-scale drawing, or evidence of a confirmed specimen.
- Visual annotations point to the plant part where the cited source says signs are typically observed.
- Sheath rot is represented at the uppermost boot sheath enclosing the young panicle. Sheath blight begins on lower sheaths near soil/water level and may spread upward and between tillers.
- Leaf blast, node blast, and neck blast are distinct plant-part presentations. Do not depict them as an inevitable progression from one to another.
- Stem-borer deadheart and whitehead are crop-stage-specific damage presentations. Do not imply that both necessarily occur sequentially on the same tiller.
- BPH hopperburn is a consequence of heavy feeding; the insect's presence at the plant base is the key observation. Yellowing alone is not confirmation.
- Progression screens are illustrative symptom views, not a fixed incubation period, clock, or guaranteed sequence. Environmental conditions, variety, crop stage, and severity change field expression.

### Case-by-case scientific anchors

| Case | Scientific identity/scope | Visual anchor | Main differential caution |
| --- | --- | --- | --- |
| BLB | *Xanthomonas oryzae* pv. *oryzae* | Water-soaked/yellow stripes from tip or margin with wavy edges; possible bacterial ooze | Kresek can resemble stem-borer deadheart |
| Rice blast | *Magnaporthe oryzae* | Pointed spindle/diamond leaf lesion; separate node/neck inset | Brown spot and other lesions can resemble blast |
| Sheath rot | *Sarocladium oryzae* | Uppermost boot sheath, irregular grey/light-brown lesion with dark reddish margin | Distinguish upper boot sheath from lower sheath blight |
| Sheath blight | *Rhizoctonia solani* | Lower sheath near water/soil line; possible upward/lateral spread | Stem rot and stem-borer injury may resemble parts of the symptom |
| BPH | *Nilaparvata lugens* | Nymphs/adults at plant base; hopperburn only after heavy feeding | Yellow/scorched plants alone do not confirm BPH |
| Stem borer | Stem-borer complex; *Scirpophaga incertulas* is one important species | Internal stem feeding; separate vegetative deadheart and reproductive whitehead | BLB kresek can resemble deadheart |

### Automated validation

`npm run test:game` now checks that:
- the evidence register and golden set contain the same six IDs;
- every case has a scientific identity/scope, multiple field cues, differential caution, visual annotations, progression caveat, and at least two valid source references;
- every source has an organization, title, and HTTPS URL;
- no case is marked expert-validated while the recorded status is pending;
- the evidence panel and plant-part diagram renderer remain present; and
- the public game remains byte-identical to the source game.

Automated checks verify data completeness and wiring, not the scientific truth of a claim or the visual accuracy of an illustration. Those still require expert review and manual inspection on phone and desktop.


### Bangladesh source context

The register also links the BRRI 2023–2024 annual report and DAE BAMIS rice disease information as local context sources. They support Bangladesh relevance and disease-surveillance/advisory context; they are **not** substituted for detailed symptom-morphology references. The BRRI annual report includes disease-survey observations from Rangpur. The DAE BAMIS page is contextual disease information, not a current pesticide-label authority. The game therefore continues to avoid product-specific spray rates and treatment schedules.


### Independent Bangladesh expert review gate

A case-by-case review protocol and sign-off matrix is maintained in `docs/testing/bangladesh-expert-review-protocol.md`. Each case now carries explicit `expertReview` metadata with pending status and blank reviewer/decision fields. CI rejects a non-pending or implied approval state unless the data is deliberately updated alongside a recorded review. No reviewer identity or approval has been fabricated.


The BRRI Annual Report 2023–24 is specifically cited to Plant Pathology Division pp. 181–182. It reports sheath blight, bacterial leaf blight, brown spot and false smut in Rangpur during T. Aman 2023; for Boro 2023–24, it reports average bacterial blight incidence 35.21% (severity 3.89), brown spot 29.21% (severity 1.73), and blast 6.67% (severity 1.56). These are historical survey observations, not current-season prevalence, a forecast, or evidence that a particular plant is infected.
