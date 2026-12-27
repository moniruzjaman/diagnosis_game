/**
 * src/games/wizard-data.ts — Crop Doctor Wizard content.
 *
 * Bangla differential-diagnosis practice cases adapted from the
 * CABI Plantwise "Diagnostic Field Guide" (Bangla) cause database
 * (moniruzjaman/diagnostic-field-guide, js/cause-database.json — CC BY-NC).
 * Educational adaptation: simplified case templates keep the guide's
 * symptom → part → distribution → likely-cause question types and its
 * differential "verify" advice. This is learning material, not a
 * field diagnosis or pesticide prescription.
 */

export type CauseId = 'pest' | 'fungal' | 'bacterial' | 'viral' | 'nutrition' | 'water' | 'weather';
export type SymptomId = 'spots' | 'yellow' | 'wilting' | 'rot' | 'mosaic' | 'holes' | 'webbing' | 'stunting' | 'dieback' | 'ooze' | 'powder' | 'margin' | 'curling';
export type PartId = 'young' | 'old' | 'root' | 'stem' | 'flowerfruit' | 'whole';
export type DistId = 'patch' | 'edge' | 'uniform' | 'rows' | 'low' | 'random';

export interface CauseGroup {
  id: CauseId;
  nameBn: string;
  shortBn: string;
  icon: string;
  aboutBn: string;
  verifyBn: string;
}

export interface WizardCrop {
  id: string;
  nameBn: string;
  icon: string;
  seasonBn: string;
  likelyCauses: CauseId[];
}

export interface SymptomDef {
  id: SymptomId;
  labelBn: string;
  icon: string;
  /** Field-note wording (different from the chip label, so selection needs understanding). */
  noteBn: string;
}

export interface PartDef { id: PartId; labelBn: string; icon: string; noteBn: string }
export interface DistDef { id: DistId; labelBn: string; icon: string; noteBn: string }

export const CAUSE_GROUPS: CauseGroup[] = [
  {
    id: 'pest', nameBn: 'পোকা / মাইট / প্রাণিজ বালাই', shortBn: 'পোকা-বালাই', icon: '🐛',
    aboutBn: 'পাতা খাওয়া, ছিদ্র, জাল, দৃশ্যমান পোকা বা মল থাকলে এই গোষ্ঠীকে সন্দেহ করুন। পাতার নিচে ডিম, লার্ভা বা জীবন্ত পোকা খুঁজুন।',
    verifyBn: 'পাতার নিচে, কাণ্ড ও শিকড় পরীক্ষা করুন। জীবন্ত পোকা, ডিম বা মল পেলে পোকাবালাই-সংক্রান্ত রোগের সম্ভাবনা বেশি।',
  },
  {
    id: 'fungal', nameBn: 'ছত্রাকজনিত রোগ', shortBn: 'ছত্রাক', icon: '🍄',
    aboutBn: 'পাতায় দাগ, পচন, গুঁড়া বা ছত্রাকের বৃদ্ধি এবং আর্দ্রতার মিল থাকলে ছত্রাকজনিত রোগের সম্ভাবনা বাড়ে। দাগের কিনারা ও মাইসেলিয়াম পরীক্ষা করুন।',
    verifyBn: 'দাগের রং, কিনারার ধরণ (গোলাকার, অনিয়মিত) ও আর্দ্রতার সম্পর্ক দেখুন। কাণ্ড কেটে ভেতরে বর্ণপরিবর্তন আছে কিনা যাচাই করুন।',
  },
  {
    id: 'bacterial', nameBn: 'ব্যাকটেরিয়াজনিত রোগ', shortBn: 'ব্যাকটেরিয়া', icon: '🦠',
    aboutBn: 'পানিভেজা ক্ষত, নরম পচন, নির্গমন বা দ্রুত ছড়ানো লক্ষণ থাকলে ব্যাকটেরিয়াজনিত রোগের সম্ভাবনা থাকতে পারে। গন্ধ ও ভেজা আবহাওয়ার সম্পর্ক দেখুন।',
    verifyBn: 'ক্ষতের চেহারা, নির্গমন, দুর্গন্ধ ও আর্দ্র আবহাওয়ার সম্পর্ক পরীক্ষা করুন। নিশ্চিত হওয়ার জন্য ল্যাব যাচাই প্রয়োজন।',
  },
  {
    id: 'viral', nameBn: 'ভাইরাস / ফাইটোপ্লাজমা-সদৃশ', shortBn: 'ভাইরাস', icon: '🧬',
    aboutBn: 'মোজাইক, পাতা কুঁকড়ানো, খর্বাকৃতি বা বিকৃত নতুন বৃদ্ধি থাকলে ভাইরাসের সম্ভাবনা বিবেচনা করুন। লক্ষণ একা নিশ্চিত নয়—বাহক পোকা ও আক্রান্ত গাছের বিন্যাস দেখুন।',
    verifyBn: 'নতুন বৃদ্ধি (কচি পাতা) লক্ষণ আছে কিনা, বাহক পোকা (এফিড, হপার) আছে কিনা, এবং আক্রান্ত গাছের বিন্যাস দেখুন। নির্ভরযোগ্য পরীক্ষা ছাড়া নিশ্চিত হবেন না।',
  },
  {
    id: 'nutrition', nameBn: 'পুষ্টি / মাটির রাসায়নিক সমস্যা', shortBn: 'পুষ্টির অভাব', icon: '🌱',
    aboutBn: 'পাতার বয়সভেদে হলুদ হওয়া, কিনারা পোড়া বা নির্দিষ্ট নকশার লক্ষণ থাকলে পুষ্টির অভাব বা মাটির রাসায়নিক সমস্যার সম্ভাবনা ভাবতে হবে।',
    verifyBn: 'পুরোনো বনাম কচি পাতায় লক্ষণের শুরু দেখুন। মাটির pH/EC, সার প্রয়োগ ও মাটি/পাতা পরীক্ষার ফলাফল মিলিয়ে দেখুন।',
  },
  {
    id: 'water', nameBn: 'পানি / শিকড় / নিষ্কাশন সমস্যা', shortBn: 'পানি-শিকড়', icon: '💧',
    aboutBn: 'ঢলে পড়া, পচন, নিচু স্থানে সমস্যা বা অতিরিক্ত শুষ্কতার সঙ্গে মিল থাকতে পারে। শিকড় বা কাণ্ডের ভিত্তি সংক্রমিত হতে পারে।',
    verifyBn: 'মাটির আর্দ্রতা, পানি জমা, নিষ্কাশন ব্যবস্থা, শিকড়ের রং/গন্ধ ও সেচের পদ্ধতি পরীক্ষা করুন। নিচু জায়গায় সমস্যা বেশি হলে জলনিষ্কাশনের সমস্যা।',
  },
  {
    id: 'weather', nameBn: 'আবহাওয়া / তাপ / লবণাক্ততা / অজৈব চাপ', shortBn: 'আবহাওয়াজনিত', icon: '☀️',
    aboutBn: 'হঠাৎ বা জমির নির্দিষ্ট অংশে একযোগে ক্ষতি, আবহাওয়া বা ইনপুটের পর লক্ষণ দেখা দিলে অজৈব চাপের সম্ভাবনা ভাবতে হবে। জমির উঁচু/নিচু অংশ, বাতাসের দিক দেখা দরকার।',
    verifyBn: 'বাতাসের দিক, জমির উচ্চতা, স্প্রে/সার/সেচের সময়, তাপ ও লবণাক্ততার চিহ্ন মিলিয়ে দেখুন। সমমিত বা বড় এলাকায় একযোগে ক্ষতি হলে অজৈব কারণের সম্ভাবনা বেশি।',
  },
];

export const WIZARD_CROPS: WizardCrop[] = [
  { id: 'rice', nameBn: 'ধান', icon: '🌾', seasonBn: 'আমন / বোরো মৌসুম', likelyCauses: ['fungal', 'bacterial', 'pest', 'nutrition', 'water'] },
  { id: 'potato', nameBn: 'আলু', icon: '🥔', seasonBn: 'শীতকাল (নভেম্বর–মার্চ)', likelyCauses: ['fungal', 'bacterial', 'pest', 'weather'] },
  { id: 'brinjal', nameBn: 'বেগুন', icon: '🍆', seasonBn: 'বর্ষা ও শীতকাল', likelyCauses: ['pest', 'fungal', 'viral', 'bacterial'] },
  { id: 'tomato', nameBn: 'টমেটো', icon: '🍅', seasonBn: 'শীতকাল (নভেম্বর–ফেব্রুয়ারি)', likelyCauses: ['fungal', 'bacterial', 'viral', 'pest', 'nutrition'] },
  { id: 'chili', nameBn: 'মরিচ', icon: '🌶️', seasonBn: 'বর্ষা ও শীতকাল', likelyCauses: ['viral', 'pest', 'fungal', 'nutrition'] },
  { id: 'jute', nameBn: 'পাট', icon: '🌿', seasonBn: 'বর্ষাকাল (মার্চ–জুন)', likelyCauses: ['fungal', 'water', 'bacterial', 'nutrition'] },
  { id: 'wheat', nameBn: 'গম', icon: '🌾', seasonBn: 'শীতকাল (নভেম্বর–মার্চ)', likelyCauses: ['fungal', 'nutrition', 'weather', 'pest'] },
  { id: 'banana', nameBn: 'কলা', icon: '🍌', seasonBn: 'সারা বছর', likelyCauses: ['fungal', 'viral', 'pest', 'nutrition'] },
  { id: 'mango', nameBn: 'আম', icon: '🥭', seasonBn: 'গ্রীষ্ম ও বর্ষা (জানুয়ারি–আগস্ট)', likelyCauses: ['fungal', 'pest', 'bacterial', 'nutrition'] },
  { id: 'mustard', nameBn: 'সরিষা', icon: '🌼', seasonBn: 'শীতকাল (অক্টোবর–ফেব্রুয়ারি)', likelyCauses: ['fungal', 'pest', 'nutrition', 'weather'] },
  { id: 'maize', nameBn: 'ভুট্টা', icon: '🌽', seasonBn: 'রবি ও খরিপ-১', likelyCauses: ['pest', 'fungal', 'nutrition', 'water'] },
  { id: 'cucurbits', nameBn: 'লাউ / কুমড়ো জাতীয়', icon: '🎃', seasonBn: 'সারা বছর (রবি ও গ্রীষ্ম)', likelyCauses: ['fungal', 'viral', 'pest', 'nutrition'] },
];

export const SYMPTOMS: SymptomDef[] = [
  { id: 'spots', labelBn: 'পাতায় দাগ / ক্ষত', icon: '🟤', noteBn: 'পাতার উপর তারতম্য বা গোল দাগ দেখা যাচ্ছে' },
  { id: 'yellow', labelBn: 'হলুদ হওয়া', icon: '🟡', noteBn: 'পাতা অকালে হলুদ হচ্ছে' },
  { id: 'wilting', labelBn: 'ঢলে পড়া (উইল্ট)', icon: '🥀', noteBn: 'গাছ বা পাতা ঝুঁকে পড়ছে, সোজা দাঁড়িয়ে থাকছে না' },
  { id: 'rot', labelBn: 'পচন / নরম টিস্যু', icon: '🍂', noteBn: 'পাতা, কাণ্ড বা ফল নরম হয়ে পচছে' },
  { id: 'mosaic', labelBn: 'মোজাইক / পাতা কুঁকড়ানো', icon: '🟢', noteBn: 'পাতায় হলুদ-সবুজ মিশ্র প্যাটার্ন বা কুঁকড়ে যাওয়া দেখা যাচ্ছে' },
  { id: 'holes', labelBn: 'ছিদ্র / খাওয়ার দাগ', icon: '🕳️', noteBn: 'পাতায় ছিদ্র বা পোকা খাওয়ার চিহ্ন আছে' },
  { id: 'webbing', labelBn: 'জাল / দৃশ্যমান পোকা', icon: '🕸️', noteBn: 'পাতায় মাকড়সার মতো জাল বা জীবন্ত পোকা দেখা যাচ্ছে' },
  { id: 'stunting', labelBn: 'খর্বাকৃতি / বৃদ্ধি কম', icon: '📉', noteBn: 'গাছের বৃদ্ধি ধীর বা অস্বাভাবিক ছোট' },
  { id: 'dieback', labelBn: 'ডগা শুকানো', icon: '✂️', noteBn: 'শাখা-ডগার প্রান্ত শুকিয়ে যাচ্ছে' },
  { id: 'ooze', labelBn: 'আঠালো রস / নির্গমন', icon: '💧', noteBn: 'ক্ষত থেকে আঠালো তরল নির্গত হচ্ছে' },
  { id: 'powder', labelBn: 'গুঁড়া / ছত্রাকের বৃদ্ধি', icon: '🪶', noteBn: 'পাতার উপর সাদা গুঁড়ার মতো আস্তরণ আছে' },
  { id: 'margin', labelBn: 'পাতার কিনারা পোড়া', icon: '🔥', noteBn: 'পাতার কিনারা ধূস্ব বা কালো হয়ে পুড়ে যাচ্ছে' },
  { id: 'curling', labelBn: 'পাতা মোড়ানো', icon: '🍃', noteBn: 'পাতা বাঁকা বা কুঁকড়ে মোড়ানো হচ্ছে' },
];

export const PARTS: PartDef[] = [
  { id: 'young', labelBn: 'কচি পাতা / ডগা', icon: '🌱', noteBn: 'কচি পাতা ও ডগায় লক্ষণ বেশি' },
  { id: 'old', labelBn: 'পুরোনো পাতা', icon: '🍂', noteBn: 'নিচের পুরোনো পাতায় লক্ষণ শুরু' },
  { id: 'root', labelBn: 'শিকড় / গোড়া', icon: '🥔', noteBn: 'শিকড় বা গাছের গোড়ায় সমস্যা' },
  { id: 'stem', labelBn: 'কাণ্ড / শাখা', icon: '🌳', noteBn: 'কাণ্ড বা শাখায় ক্ষত ও পচন' },
  { id: 'flowerfruit', labelBn: 'ফুল / ফল / দানা', icon: '🍅', noteBn: 'ফুল, ফল বা দানায় ক্ষতি' },
  { id: 'whole', labelBn: 'পুরো গাছ', icon: '🌿', noteBn: 'গাছের বিভিন্ন অংশে ছড়িয়ে আছে' },
];

export const DISTRIBUTIONS: DistDef[] = [
  { id: 'patch', labelBn: 'বিক্ষিপ্ত গাছ / ছোট দাগে', icon: '📍', noteBn: 'জমির এখান-সেখান কয়েকটি গাছে, ছোট ছোট দাগে' },
  { id: 'edge', labelBn: 'জমির কিনারায় / এক পাশ থেকে', icon: '🏞️', noteBn: 'জমির কিনারা বা এক পাশ থেকে শুরু হয়েছে' },
  { id: 'uniform', labelBn: 'প্রায় সব জমিতে সমান', icon: '🟰', noteBn: 'প্রায় সব জমিতে প্রায় সমানভাবে দেখা যাচ্ছে' },
  { id: 'rows', labelBn: 'সারি / সেচ লাইনের বরাবর', icon: '📏', noteBn: 'সারি বা সেচের লাইন ধরে ধরে ছড়িয়েছে' },
  { id: 'low', labelBn: 'নিচু / পানি জমে এমন স্থানে', icon: '💧', noteBn: 'জমির নিচু অংশে, যেখানে পানি জমে থাকে' },
  { id: 'random', labelBn: 'অনিয়মিতভাবে ছড়াচ্ছে', icon: '🎲', noteBn: 'কোনো নির্দিষ্ট ছক ছাড়া অনিয়মিতভাবে ছড়িয়ে পড়ছে' },
];

/** Case templates derived from the field guide's scoring rules (one template per rule). */
export interface WizardCaseTemplate {
  id: string;
  cause: CauseId;
  symptoms: SymptomId[];
  part: PartId;
  distribution: DistId;
  /** Environment cue shown inside the field note (null = no cue). */
  envBn: string | null;
  /** Differential reason (from the field guide's scoring rule). */
  reasonBn: string;
}

export const CASE_TEMPLATES: WizardCaseTemplate[] = [
  { id: 'water-wilt-young', cause: 'water', symptoms: ['wilting'], part: 'young', distribution: 'low', envBn: 'জমি বেশ ভেজা আছে, নিচু অংশে পানি জমে আছে', reasonBn: 'কচি চারা ভেজা মাটিতে ঢলে পড়া—পানি/শিকড়ের সমস্যার সম্ভাবনা বেশি।' },
  { id: 'fungal-spots-uniform', cause: 'fungal', symptoms: ['spots'], part: 'whole', distribution: 'uniform', envBn: 'সম্প্রতি বৃষ্টি ও মেঘলা আবহাওয়া গেছে', reasonBn: 'পাতায় জল-ভেজা দাগ ও বৃষ্টির পর বিস্তার—ছত্রাকজনিত রোগের চিহ্ন।' },
  { id: 'viral-mosaic-young', cause: 'viral', symptoms: ['mosaic'], part: 'young', distribution: 'patch', envBn: null, reasonBn: 'কচি পাতায় মোজাইক—ভাইরাসের সম্ভাবনা; বাহক পোকা আছে কিনা যাচাই করুন।' },
  { id: 'nutrition-yellow-old', cause: 'nutrition', symptoms: ['yellow'], part: 'old', distribution: 'uniform', envBn: null, reasonBn: 'পুরোনো পাতা হলে হলুদ ও সব জমিতে সমান—পুষ্টির অভাবের সম্ভাবনা।' },
  { id: 'pest-holes-webbing', cause: 'pest', symptoms: ['holes', 'webbing'], part: 'whole', distribution: 'patch', envBn: null, reasonBn: 'ছিদ্র ও জাল—জীবন্ত পোকা-বালাই-সংক্রান্ত লক্ষণ।' },
  { id: 'bacterial-rot-ooze', cause: 'bacterial', symptoms: ['rot', 'ooze'], part: 'stem', distribution: 'patch', envBn: 'কয়েকদিন ধরে ভেজা-ঘোলা আবহাওয়া', reasonBn: 'পচন ও আঠালো নির্গমন আর্দ্রতার সাথে—ব্যাকটেরিয়াজনিত রোগের ক্লাসিক লক্ষণ।' },
  { id: 'weather-dieback-hot', cause: 'weather', symptoms: ['dieback'], part: 'young', distribution: 'edge', envBn: 'সম্প্রতি গরম শুষ্ক বাতাস বয়ে গেছে', reasonBn: 'ডগার প্রান্ত শুকিয়ে যাওয়া ও শুষ্ক-গরম আবহাওয়া—অজৈব চাপের সম্ভাবনা।' },
  { id: 'fungal-powder', cause: 'fungal', symptoms: ['powder'], part: 'whole', distribution: 'patch', envBn: 'আবহাওয়ায় আর্দ্রতা বেশি', reasonBn: 'সাদা গুঁড়ার আস্তরণ ও আর্দ্রতা—ছত্রাকজনিত রোগ।' },
  { id: 'viral-mosaic-stunting', cause: 'viral', symptoms: ['mosaic', 'stunting'], part: 'young', distribution: 'patch', envBn: null, reasonBn: 'কচি পাতায় মোজাইক ছোপ ও গাছ খর্বাকৃতি—ভাইরাস বা ফাইটোপ্লাজমার প্রবল ইঙ্গিত (বাহক পোকা খুঁজুন)।' },
  { id: 'nutrition-margin-uniform', cause: 'nutrition', symptoms: ['margin'], part: 'old', distribution: 'uniform', envBn: null, reasonBn: 'জমিজুড়ে সমানভাবে পাতার কিনারা পোড়া—পটাশিয়াম ঘাটতি বা লবণাক্ততা/খরা চাপ যাচাই করুন।' },
  { id: 'pest-curling-young', cause: 'pest', symptoms: ['curling'], part: 'young', distribution: 'patch', envBn: null, reasonBn: 'কচি পাতা কুঁকড়ানো—প্রথমে পাতার নিচে ১০× লেন্সে মাইট, থ্রিপস বা এফিড পরীক্ষা করুন; পোকা না পেলে ভাইরাস ভাবুন।' },
];

/** A fully generated case with its crop and evidence chips. */
export interface WizardCase {
  template: WizardCaseTemplate;
  crop: WizardCrop;
  /** Symptom chip ids offered in step 1 (true symptoms + distractors). */
  symptomOptions: SymptomId[];
  partOptions: PartId[];
  distOptions: DistId[];
  /** Cause options offered in step 4 (true + distractors). */
  causeOptions: CauseId[];
}

const shuffle = <T,>(items: readonly T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const SYMPTOM_IDS = SYMPTOMS.map((s) => s.id);
const PART_IDS = PARTS.map((p) => p.id);
const DIST_IDS = DISTRIBUTIONS.map((d) => d.id);
const CAUSE_IDS = CAUSE_GROUPS.map((c) => c.id);

/** Pick `count` distractors not in `exclude`, from a preferred pool when possible. */
const pickDistractors = <T,>(all: readonly T[], exclude: readonly T[], preferred: readonly T[], count: number): T[] => {
  const out: T[] = [];
  for (const candidate of shuffle(preferred)) {
    if (out.length >= count) break;
    if (!exclude.includes(candidate) && !out.includes(candidate)) out.push(candidate);
  }
  for (const candidate of shuffle(all)) {
    if (out.length >= count) break;
    if (!exclude.includes(candidate) && !out.includes(candidate)) out.push(candidate);
  }
  return out;
};

export const buildWizardCase = (template: WizardCaseTemplate): WizardCase => {
  // Crop: prefer crops whose likely causes include the case's cause.
  const candidates = WIZARD_CROPS.filter((c) => c.likelyCauses.includes(template.cause));
  const crop = (candidates.length ? candidates : WIZARD_CROPS)[Math.floor(Math.random() * (candidates.length || WIZARD_CROPS.length))];

  // Symptom chips: the case's true symptoms plus distractors (6 total where possible).
  const symptomOptions = shuffle([
    ...template.symptoms,
    ...pickDistractors(SYMPTOM_IDS, template.symptoms, SYMPTOM_IDS, Math.max(0, 6 - template.symptoms.length)),
  ]);

  const partOptions = shuffle([template.part, ...pickDistractors(PART_IDS, [template.part], PART_IDS, 3)]);
  const distOptions = shuffle([template.distribution, ...pickDistractors(DIST_IDS, [template.distribution], DIST_IDS, 3)]);

  // Cause chips: crop's likely causes (always includes the true cause) topped up to 5.
  const causeOptions = shuffle([...new Set([template.cause, ...crop.likelyCauses, ...pickDistractors(CAUSE_IDS, [template.cause, ...crop.likelyCauses], CAUSE_IDS, 2)])].slice(0, 5));

  return { template, crop, symptomOptions, partOptions, distOptions, causeOptions };
};

/** Session = N shuffled case templates (all 11 rotate across replays). */
export const buildWizardSession = (rounds = 5): WizardCase[] =>
  shuffle(CASE_TEMPLATES).slice(0, Math.min(rounds, CASE_TEMPLATES.length)).map(buildWizardCase);

export const symptomDef = (id: SymptomId): SymptomDef => SYMPTOMS.find((s) => s.id === id)!;
export const partDef = (id: PartId): PartDef => PARTS.find((p) => p.id === id)!;
export const distDef = (id: DistId): DistDef => DISTRIBUTIONS.find((d) => d.id === id)!;
export const causeDef = (id: CauseId): CauseGroup => CAUSE_GROUPS.find((c) => c.id === id)!;

/** Per-case scoring weights. */
export const WIZARD_SCORE = {
  symptom: 6,   // per correctly identified symptom
  symptomPenalty: 3,
  part: 10,
  distribution: 10,
  diagnosis: 25,
} as const;
