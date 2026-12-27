# Converting quiz-type games to image-based — what changed and how to extend it

Scope: **no new catalog game was added.** The existing text-first games were
modified to present their existing content visually, backed by two shared,
reusable layers under `src/arcade/` so the same conversion can be applied to
future content without duplicating logic.

## Two visual layers (and when each is used)

1. **Real photographs — `src/arcade/symptom-photos.ts` + `public/symptom-photos/`**
   108 genuine field photographs of the 22 symptom types from the appendix-5
   visual handbook ("উপসর্গের চিত্র হ্যান্ডবুক", book pages ৯৩–১১৪) of the
   Bangla field guide (CABI Plantwise adaptation, CC BY-NC 4.0). Each entry
   carries its Bengali caption, crops, cause group and **book page**, so every
   game surface can cite exactly where the photo comes from and the learner can
   jump back to the book.
2. **Schematic SVG — `src/arcade/symptom-art.tsx`**
   Small stylised diagrams (the same convention CABI/extension field guides
   use) for content that has **no** genuine photo in the handbook: rice-specific
   symptoms (BLB, blast, hopper burn, gall midge) and abstract concepts (ETL
   gauge, bio-control, IPM bin icons). Honest by design — a photo is only
   shown where the photograph really is the concept being taught.

`src/arcade/SymptomPhoto.tsx` renders a handbook photo (lazy, `object-cover`,
citation chip) and degrades to the schematic layer if the file is unavailable,
so the game keeps teaching offline.

## Shared building blocks

- **`src/arcade/symptom-art.tsx`** — `<SymptomIllustration kind="blb" />`:
  `blb`, `blast`, `hopper_burn`, `gall_midge`, `etl`, `bio_control`,
  `healthy`, plus the IPM Sorter bin icons `cultural_control` and
  `chemical_control`. All share one 198×198 canvas so the same markup can be
  cropped into jigsaw tiles purely via SVG `viewBox`.
- **`src/arcade/JigsawReveal.tsx`** — "image broken into N parts, align them
  for the true result." Content-agnostic: pass a `kind` (SVG art) or a `photo`
  URL (real handbook photograph, sliced via CSS `background-position`),
  a grid size (`cols`, default 3 → 9 pieces; try `cols={2}` for a gentler
  round). Shuffles, tap-two-to-swap, calls `onSolved()`.
- **`src/arcade/symptom-photos.ts`** — the photo manifest with helpers
  (`photosByType`, `photosByGroup`, `randomPhotoOfGroup`,
  `photoGroupForWizardCause`, `photoCitation`, BASE_URL-aware `photoUrl`).
- **`src/arcade/data.ts`** — content stays single-sourced; games only add
  visual fields (`visualKind`, `photoType`) and the `buildPhotoQuestions`
  generator.

## Applied to the existing games

1. **Symptom ↔ Cause Match (`src/games/MatchGame.tsx`)**
   - The deck now mixes the original six rice pairs (schematic art) with eight
     pairs from the handbook (REAL photos, one per handbook cause group); a
     round draws a random 8 of the 14 pairs, so replays rotate content.
   - The memory-match "symptom" card face shows the real photograph (or the
     schematic) above a short caption, instead of a generic 🔍 emoji.
   - Bonus round after a win: `JigsawReveal` reassembles one matched
     symptom's **real photo**, then the learner picks its correct cause among
     2 look-alikes from the same round — a "confusing diagnosis" check that
     the image alone taught something. The photo's caption and book-page
     citation are shown once the jigsaw is solved.
2. **Crop Quickfire (`src/games/QuizGame.tsx`)**
   - Existing text questions that describe a visible symptom (BLB, blast,
     BPH, gall midge, bio-control) now render their schematic illustration
     beside the question. ETL/IPM-concept questions intentionally stay
     text-only — forcing an image there would be misleading.
   - New photo-diagnosis questions generated from the handbook: a real photo
     + "ছবিতে দেখা এই লক্ষণটি কোন কারণগোষ্ঠীর?" with 4 cause-group options and
     the photo's caption + book page as the teaching fact. Up to 4 per round,
     each from a different cause group.
3. **Field Hunt (`src/games/HuntGame.tsx`)**
   - Core word-search mechanic unchanged (it tests term recall). When a word
     is found, its schematic illustration now flashes up with the meaning, so
     the acronym stops being letters and becomes something the learner has seen.
4. **IPM Sorter (`src/games/SortGame.tsx`)**
   - The sortable items stay textual (they are conceptual actions), but each
     *bin* is now illustrated with a representative schematic (field rows for
     cultural, beneficial insect for biological, spray nozzle for chemical).
5. **Crop Doctor Wizard (`src/games/WizardGame.tsx`)**
   - Case content and scoring untouched. The teaching feedback step now also
     shows a real handbook photograph of the case's **cause group**, clearly
     labelled as a group example (not the synthetic case), with caption and
     book-page citation — connecting the wizard to the visual handbook.

## Offline / PWA behaviour

The 108 photos (~1.2 MB) are deliberately excluded from the install-time
precache (`scripts/build-pwa-assets.mjs`); the service worker runtime-caches
each photo on first view, so the shell install stays light while every game
becomes fully offline on its second play.

## Recommended next (same pattern, not yet done)

- **Jigsaw difficulty toggle** — `JigsawReveal` already accepts `cols`; expose
  `cols={2}` (4 pieces) for younger learners as a setting rather than fixed 9.
- **Wizard case photos per symptom** — when the field guide's per-crop photo
  coverage grows, map `WizardCaseTemplate` ids to specific photo types
  (instead of cause-group pools) for even tighter visual fidelity.
- **Field Hunt photo hints** — if handbook photos matching the hunt terms are
  added later, swap the schematic flash for `SymptomPhoto`.
