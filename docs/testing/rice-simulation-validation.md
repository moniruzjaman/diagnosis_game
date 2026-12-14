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

## Bangladesh-first disease and pest reference matrix

The BRRI Rice Profile publishes disease-specific and insect-specific Bangla fact sheets. These are the primary Bangladesh extension references for this game. BRRI annual-report surveillance and DAE/BAMIS are used for local context. International references are supplementary only where a specific morphology detail needs corroboration.

| Case | Bangladesh primary reference | Supplementary reference | Review caveat |
| --- | --- | --- | --- |
| Bacterial leaf blight (BLB) | [BRRI Annual Report 2023–24, Plant Pathology Division](https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-brri/2024/12/e0931e92e5934bf0ac81365c0ac723e9.pdf); [DAE/BAMIS rice disease information](https://www.bamis.gov.bd/en/diseases/1/all/76/); [BRRI পাতাপোড়া fact sheet](https://riceprofile.brri.gov.bd/media/documents/file/rogbalai_58447_2021-11-09.pdf) | [TNAU BLB](https://www.agritech.tnau.ac.in/expert_system/paddy/cpdisblb.html) | BRRI leaflet title alone does not prove that every symptom is BLB; verify exact pathogen and morphology before mapping it to this case. |
| Rice blast | [BRRI Blast Fact Sheet 4](https://riceprofile.brri.gov.bd/media/documents/file/rogbalai_27256_2021-11-09.pdf); [BRRI major rice disease guidance](https://brri.gov.bd/pages/static-pages/6922dff0933eb65569e24bf8) | [IRRI blast fact sheet](https://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/blast-leaf-collar) | Verify leaf, node and neck as distinct plant-part presentations; not an inevitable sequence. |
| Sheath rot | [BRRI খোলপচা Fact Sheet 5](https://riceprofile.brri.gov.bd/media/documents/file/rogbalai_25105_2021-11-09.pdf) | [TNAU sheath rot](https://www.agritech.tnau.ac.in/expert_system/paddy/cpdissrsb.html) | Verify uppermost boot sheath and panicle symptoms from the BRRI leaflet; do not confuse with lower-sheath sheath blight. |
| Sheath blight | [BRRI খোলপোড়া Fact Sheet 3](https://riceprofile.brri.gov.bd/media/documents/file/rogbalai_41805_2021-11-09.pdf); [BRRI disease guidance](https://riceprofile.brri.gov.bd/index.php/cultivation/disease) | [IRRI sheath blight](https://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/sheath-blight) | BRRI leaflet describes lower plant/leaf-sheath lesions and possible spread; retain the lower-sheath start. |
| Brown planthopper (BPH) | [BRRI বাদামি গাছফড়িং Fact Sheet 12](https://riceprofile.brri.gov.bd/media/documents/file/insect_70005_2021-11-09.pdf); [BRRI insect fact-sheet index](https://riceprofile.brri.gov.bd/cultivation/insect) | [ICAR-NBAIR BPH](https://databases.nbair.res.in/rice/pest_description.php?user_id=3) | Confirm insects at the plant base; yellowing alone is not sufficient. |
| Stem borer | [BRRI হলুদ মাজরা পোকা Fact Sheet 3](https://riceprofile.brri.gov.bd/media/documents/file/insect_71446_2021-11-09.pdf); [BRRI insect fact-sheet index](https://riceprofile.brri.gov.bd/cultivation/insect) | [TNAU stem borer](https://agritech.tnau.ac.in/expert_system/paddy/cppests_SB.html) | BRRI leaflet is the local primary reference; confirm exact species and deadheart/whitehead crop-stage claims with a Bangladesh entomologist. |

## Diagnostic caution

Symptoms overlap. A responsible field workflow combines field history, distribution of affected plants, crop growth stage, whole-plant inspection, and local DAE extension guidance where uncertainty remains. A single symptom is not conclusive; field history, crop stage, affected plant parts, field distribution and whole-plant inspection should be considered together.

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

All six cases are **Bangladesh-first source-linked for educational use; not expert-certified**. The institutional and university sources support the listed general signs, but the repository does not yet contain a recorded review by a named Bangladesh rice pathologist/entomologist or DAE/BARI/BRRI reviewer. Do not describe the content as scientifically certified or expert-validated; independent expert sign-off is not a release requirement.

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
- no case is described as expert-validated or certified without a documented qualified review;
- the evidence panel and plant-part diagram renderer remain present; and
- the public game remains byte-identical to the source game.

Automated checks verify data completeness and wiring, not the scientific truth of a claim or the visual accuracy of an illustration. These remain limitations of automated validation; manual phone/desktop inspection is still recommended.


### Bangladesh source context

The register now links BRRI's disease and insect fact-sheet catalogues and six Bangladesh case-specific fact sheets, alongside BRRI Annual Report 2023–24 and DAE/BAMIS. Each case includes an explicit Bangladesh evidence note. The BRRI annual report provides local surveillance context; DAE/BAMIS provides Bangladesh disease context. Neither is misrepresented as a case-level expert sign-off. The BRRI annual report includes disease-survey observations from Rangpur. The DAE BAMIS page is contextual disease information, not a current pesticide-label authority. The game continues to avoid product-specific spray rates and treatment schedules.


### Bangladesh source review and release policy

A case-by-case Bangladesh source review matrix is maintained in `docs/testing/bangladesh-expert-review-protocol.md`. Independent expert sign-off is not required for educational release. CI checks Bangladesh institutional source coverage and honest source-linked labels; it does not assert expert certification.


The BRRI Annual Report 2023–24 is specifically cited to Plant Pathology Division pp. 181–182. It reports sheath blight, bacterial leaf blight, brown spot and false smut in Rangpur during T. Aman 2023; for Boro 2023–24, it reports average bacterial blight incidence 35.21% (severity 3.89), brown spot 29.21% (severity 1.73), and blast 6.67% (severity 1.56). These are historical survey observations, not current-season prevalence, a forecast, or evidence that a particular plant is infected.


## Bangladesh-source quality rule

The previous Sri Lanka Department of Agriculture references have been removed from the active evidence register and case matrix. Bangladesh institutional sources are now primary. Where a BRRI leaflet is scanned or its text is not machine-readable, its existence and title are confirmed by the BRRI Rice Profile catalogue, but a reviewer must inspect the actual page image and record the exact evidence location before signing off the symptom claim. The BLB case explicitly flags that the generic BRRI পাতাপোড়া leaflet title alone is insufficient to establish pathogen identity. Expert sign-off is not a release gate. The material remains source-linked, not expert-certified.


## Educational release status

The six cases are released on a Bangladesh-first source-linked basis without an expert sign-off gate. Automated checks verify source coverage, data integrity, gameplay wiring and parity; they cannot certify scientific truth or exact visual morphology. Keep the non-certification disclaimer visible and refer uncertain field cases to local DAE extension services.
