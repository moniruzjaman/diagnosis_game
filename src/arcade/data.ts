// --- Shared agricultural content for the Mini Games Arcade ---
// Content mirrors ENCYCLOPEDIA_DATA in App.tsx (kept standalone to avoid circular imports).
import type { VisualKind } from './symptom-art';
import { PHOTO_GROUPS, photoCitation, photoGroupsPresent, photosByType, randomPhotoOfGroup, type PhotoGroupId, type SymptomPhoto } from './symptom-photos';

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number; // index into options
  fact: string;   // teaching explanation shown after answering
  /** Optional schematic illustration drawn beside the question (see symptom-art.tsx).
   * Only set when the question itself describes something visible — concept
   * questions (ETL definition, IPM hierarchy) stay text-only on purpose. */
  visualKind?: VisualKind;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'ধানের পাতার কিনারা বরাবর ঢেউখেলানো হলুদ-সাদা দাগ দেখা গেলে কোন রোগের সম্ভাবনা সবচেয়ে বেশি?',
    options: ['ধানের ব্লাস্ট', 'ব্যাকটেরিয়া জনিত ধসা রোগ (BLB)', 'নলি মাছি', 'খয়েরি গাঁজ রোগ'],
    answer: 1,
    fact: 'BLB একটি ব্যাকটেরিয়া জনিত রোগ — পাতার কিনারা থেকে দাগ শুরু হয়ে দ্রুত ছড়ায়।',
    visualKind: 'blb',
  },
  {
    q: 'পাতায় "চোখের মতো" বা নৌকার আকৃতির দাগ দেখা যায় কোন রোগে?',
    options: ['ধানের ব্লাস্ট', 'হোয়াইট টিপ', 'শ্যালিক ব্লাস্ট', 'ভাইরাসজনিত মোজাইক'],
    answer: 0,
    fact: 'ব্লাস্ট ছত্রাকজনিত রোগ; দাগের মাঝে হালকা, কিনারা বাদামি — চোখের মতো দেখায়।',
    visualKind: 'blast',
  },
  {
    q: '"হপার বার্ন" (গাছ পুড়ে যাওয়ার মতো হলুদ হওয়া) কার কারণে হয়?',
    options: ['নলি মাছি', 'বাদামী গাছ ফড়িং (BPH)', 'সবুজ গাছ পোকা', 'মাজরা পোকা'],
    answer: 1,
    fact: 'BPH গাছের গোড়ায় বসে রস চুষে খায়, ফলে চক্রাকারে গাছ পুড়ে যাওয়ার মতো মরে।',
    visualKind: 'hopper_burn',
  },
  {
    q: 'ধানে "পেঁয়াজ পাতা" বা "সিলভার শুট" লক্ষণটি কোন পোকার আক্রমণের?',
    options: ['বাদামী গাছ ফড়িং', 'আলোফাঁদ পোকা', 'নলি মাছি (Gall Midge)', 'থ্রিপস'],
    answer: 2,
    fact: 'নলি মাছির লার্ভা কুশি খেয়ে ফেলে, ফলে নতুন পাতা পেঁয়াজ পাতার মতো পেঁচিয়ে বের হয়।',
    visualKind: 'gall_midge',
  },
  {
    q: 'অর্থনৈতিক দ্বারপ্রান্ত (ETL) মানে কী?',
    options: [
      'সর্বদা কীটনাশক স্প্রে করার সময়',
      'পোকার আক্রমণ এমন মাত্রায় পৌঁছালে দমন ব্যবস্থা শুরু করতে হবে যাতে ক্ষতি অর্থনৈতিক আহতমাত্রা (EIL) ছাড়িয়ে না যায়',
      'ফসল কাটার সঠিক সময়',
      'সার প্রয়োগের পরিমাণ',
    ],
    answer: 1,
    fact: 'ETL হলো দমন ব্যবস্থা শুরু করার সীমারেখা (action threshold), অর্থনৈতিক আহতমাত্রা (EIL) নয়। EIL হলো আহতের এমন মাত্রা যেখানে ক্ষতির পরিমাণ দমন খরচের সমান হয়। ETL হলো পোকার ওপর দ্রুত পদক্ষেপ নেওয়ার সীমা যাতে EIL ছাড়িয়ে না যেতে হয়।',
  },
  {
    q: 'বন্ধু পোকা বা পাখি ব্যবহার করে বালাই দমনকে কী বলে?',
    options: ['রাসায়নিক দমন', 'যান্ত্রিক দমন', 'জৈবিক দমন', 'সাংস্কৃতিক দমন'],
    answer: 2,
    fact: 'জৈবিক দমন পরিবেশবান্ধব — উপকারী পোকা সংরক্ষণে পার্চিং (ডাল পোতা) সাহায্য করে।',
    visualKind: 'bio_control',
  },
  {
    q: 'IPM (সমন্বিত বালাই ব্যবস্থাপনা)-তে রাসায়নিক দমনের অবস্থান কেমন?',
    options: ['প্রথম পছন্দ', 'মাঝারি পছন্দ', 'সর্বশেষ উপায়', 'ব্যবহার নিষিদ্ধ'],
    answer: 2,
    fact: 'IPM-এ সাংস্কৃতিক → যান্ত্রিক → জৈবিক দমন আগে; কীটনাশক সর্বশেষ ও প্রয়োজনভিত্তিক।',
  },
  {
    q: 'BLB আক্রমণে প্রথমে কোন কাজটি করা উচিত?',
    options: ['আরও ইউরিয়া সার দেওয়া', 'ইউরিয়া সার বন্ধ করে জমির পানি বের করে দেওয়া', 'কোনো করণীয় নেই', 'পুরো ফসল কেটে ফেলা'],
    answer: 1,
    fact: 'বেশি নাইট্রোজেন BLB বাড়ায়; পানি সরিয়ে পটাশ প্রয়োগ করলে গাছ দ্রুত সুস্থ হয়।',
  },
  {
    q: 'মাঠ পর্যবেক্ষণে (Scouting) সাধারণত কোন প্যাটার্নে হাঁটতে হয়?',
    options: ['সোজা রেখায়', 'W প্যাটার্নে', 'গোল করে', 'কোনো নির্দিষ্ট প্যাটার্ন নেই'],
    answer: 1,
    fact: 'W প্যাটার্নে হাঁটলে মাঠের বিভিন্ন বিন্দু থেকে নমুনা নিয়ে প্রতিনিধিত্বমূলক তথ্য পাওয়া যায়।',
  },
  {
    q: 'খরা, লবণাক্ততা বা পুষ্টির অভাবের মতো জীবিত মাধ্যম ছাড়া ফসলের ক্ষতিকে কী বলে?',
    options: ['জীবজ বালাই', 'অজীবজ সমস্যা (Abiotic Stress)', 'ছত্রাক রোগ', 'ভাইরাস রোগ'],
    answer: 1,
    fact: 'অজীবজ সমস্যায় রোগবালাই না পেলেও সেচ ব্যবস্থাপনা ও সুষম সার প্রয়োগ জরুরি।',
  },
  {
    q: 'বাদামী গাছ ফড়িং দমনে কোন পদ্ধতিগুলো কার্যকর?',
    options: ['আলোক ফাঁদ + বিলি পদ্ধতি + হাঁস পালন', 'শুধু কীটনাশক স্প্রে', 'অতিরিক্ত ইউরিয়া', 'আলো একদম বন্ধ রাখা'],
    answer: 0,
    fact: 'আলোক ফাঁদ BPH-কে আকর্ষণ করে; হাঁস ও বিলি পদ্ধতি জৈবিকভাবে এদের কমায়।',
  },
  {
    q: 'সপ্তাহে অন্তত কতবার মাঠ পর্যবেক্ষণ করা উচিত?',
    options: ['১ বার', '২ বার', '৫ বার', 'মৌসুমে ১ বার'],
    answer: 1,
    fact: 'নিয়মিত (সপ্তাহে অন্তত ২ বার) পর্যবেক্ষণে ঠিক সময়ে দমন সিদ্ধান্ত নেওয়া যায়।',
  },
];

// ---------------------------------------------------------------------------
// Photo-diagnosis questions — real handbook photographs (appendix-5) turned
// into "look at the picture, name the cause group" questions. Built fresh on
// every call so rounds keep rotating through all 8 handbook groups.
// ---------------------------------------------------------------------------

export interface PhotoQuizQuestion {
  photo: SymptomPhoto;
  q: string;
  options: string[];
  answer: number;
  fact: string;
}

const groupLabel = (id: PhotoGroupId): string => {
  const g = PHOTO_GROUPS.find((x) => x.id === id);
  return g ? `${g.emoji} ${g.labelBn}` : id;
};

const shuffle = <T,>(arr: readonly T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const PHOTO_QUESTION_TEXT = 'ছবিতে দেখা এই লক্ষণটি কোন কারণগোষ্ঠীর?';

/** Up to `count` photo questions, each from a different handbook cause group. */
export const buildPhotoQuestions = (count: number): PhotoQuizQuestion[] => {
  const groups = photoGroupsPresent();
  return shuffle(groups)
    .slice(0, Math.min(count, groups.length))
    .map((g) => {
      const photo = randomPhotoOfGroup(g);
      if (!photo) return null;
      const distractorIds = shuffle(groups.filter((x) => x !== g)).slice(0, 3);
      const optionIds = shuffle([g, ...distractorIds]);
      const options = optionIds.map(groupLabel);
      return {
        photo,
        q: PHOTO_QUESTION_TEXT,
        options,
        answer: optionIds.indexOf(g),
        fact: `${photo.titleBn} — ${photo.captionBn} (${photo.cropsBn}) · ${photoCitation(photo)}`,
      } satisfies PhotoQuizQuestion;
    })
    .filter((x): x is PhotoQuizQuestion => x !== null);
};

// ---------------------------------------------------------------------------
// Symptom ↔ Cause memory match
// ---------------------------------------------------------------------------

export interface MatchPair {
  id: string;
  symptom: string;
  cause: string;
  icon: string;
  /** Schematic illustration key (see src/arcade/symptom-art.tsx) used to
   * render this pair visually instead of/alongside the icon+text. */
  visualKind?: VisualKind;
  /** Real handbook photograph type (see src/arcade/symptom-photos.ts).
   * When set, the photo is the card face; `visualKind` is only the fallback. */
  photoType?: string;
}

// For the Symptom ↔ Cause matching (memory/concentration) game.
// Two tiers of content:
//  - the original six rice pairs (schematic SVG art), and
//  - eight pairs from the appendix-5 visual handbook (REAL photos), one per
//    handbook cause group, so the memory deck itself teaches book content.
export const MATCH_PAIRS: MatchPair[] = [
  { id: 'blb', symptom: 'পাতার কিনারা ঢেউখেলানো হলুদ দাগ', cause: 'ব্যাকটেরিয়া (BLB)', icon: '🍂', visualKind: 'blb' },
  { id: 'blast', symptom: 'পাতায় চোখের মতো দাগ', cause: 'ছত্রাক (ব্লাস্ট)', icon: '🍂', visualKind: 'blast' },
  { id: 'bph', symptom: 'গোড়ায় পোকা, হপার বার্ন', cause: 'বাদামী গাছ ফড়িং', icon: '🦗', visualKind: 'hopper_burn' },
  { id: 'midge', symptom: 'কুশি পেঁয়াজ পাতার মতো', cause: 'নলি মাছি', icon: '🦗', visualKind: 'gall_midge' },
  { id: 'etl', symptom: 'দমন ব্যবস্থা শুরু করার সীমারেখা', cause: 'অর্থনৈতিক দ্বারপ্রান্ত (ETL)', icon: '🌾', visualKind: 'etl' },
  { id: 'bio', symptom: 'পার্চিং ও উপকারী পোকা', cause: 'জৈবিক দমন', icon: '🔬', visualKind: 'bio_control' },
  // --- উপসর্গের চিত্র হ্যান্ডবুক (পরিশিষ্ট-৫) থেকে বাস্তব ছবির জোড়া ---
  { id: 'powdery', symptom: 'পাতার ওপর সাদা গুঁড়ার আস্তরণ', cause: 'ছত্রাক (পাউডারি মিলডিউ)', icon: '🍄', photoType: 'powdery-mildew', visualKind: 'blast' },
  { id: 'rootknot', symptom: 'শিকড়ে গোল ও অসমান গিঁট/টিউমার', cause: 'ব্যাকটেরিয়া-নেমাটোড (ক্রাউন গল)', icon: '🦠', photoType: 'root-knot', visualKind: 'blast' },
  { id: 'mosaic', symptom: 'পাতায় হলুদ-সবুজ মোজাইক প্যাটার্ন', cause: 'ভাইরাস (মোজাইক)', icon: '🧬', photoType: 'mosaic', visualKind: 'gall_midge' },
  { id: 'littleleaf', symptom: 'অতি ক্ষুদ্র পাতার গুচ্ছ, বিনা পচনে', cause: 'ফাইটোপ্লাজমা', icon: '🧪', photoType: 'little-leaf', visualKind: 'gall_midge' },
  { id: 'leafchew', symptom: 'পাতার কিনারা খুবলে খাওয়া', cause: 'পোকামাকড় (লেদা/গুবরে)', icon: '🐛', photoType: 'leaf-chewing', visualKind: 'hopper_burn' },
  { id: 'mitecurl', symptom: 'পাতা দুমড়ে-মুচড়ে ফিতার মতো', cause: 'মাইট', icon: '🕷️', photoType: 'mite-distortion', visualKind: 'gall_midge' },
  { id: 'chlorosis', symptom: 'পাতা সম্পূর্ণ ফ্যাকাশে হলুদ', cause: 'পুষ্টি ঘাটতি (নাইট্রোজেন)', icon: '🍂', photoType: 'chlorosis', visualKind: 'blb' },
  { id: 'droughtwilt', symptom: 'চারা গাছ ঢলে পড়া, রসস্ফীতি কম', cause: 'পানির তীব্র অভাব (অজৈব)', icon: '🌡️', photoType: 'drought-wilt', visualKind: 'hopper_burn' },
];

/** A random photo for a pair's photoType (undefined when the pair has none). */
export const pairPhoto = (pair: MatchPair): SymptomPhoto | undefined => {
  if (!pair.photoType) return undefined;
  const pool = photosByType(pair.photoType);
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : undefined;
};

// Word list for the Field Hunt (word search) game
export const HUNT_WORDS = ['BLB', 'IPM', 'BPH', 'ETL', 'SCOUT'];

export const HUNT_HINTS: Record<string, string> = {
  BLB: 'ব্যাকটেরিয়া জনিত ধসা রোগ',
  IPM: 'সমন্বিত বালাই ব্যবস্থাপনা',
  BPH: 'বাদামী গাছ ফড়িং',
  ETL: 'অর্থনৈতিক দ্বারপ্রান্ত',
  SCOUT: 'মাঠ পর্যবেক্ষণ (Scouting)',
};

/** Schematic illustration revealed when a Field Hunt word is found — the word
 * stops being a bare acronym and becomes something the learner has SEEN. */
export const HUNT_WORD_ART: Record<string, VisualKind> = {
  BLB: 'blb',
  BPH: 'hopper_burn',
  ETL: 'etl',
  IPM: 'bio_control',
  SCOUT: 'healthy',
};

export type SortBin = 'cultural' | 'biological' | 'chemical';

export interface SortItem {
  label: string;
  bin: SortBin;
}

// For the IPM sorting game
export const SORT_ITEMS: SortItem[] = [
  { label: 'আলোক ফাঁদ', bin: 'cultural' },
  { label: 'সুষম সার', bin: 'cultural' },
  { label: 'পর্যায়ক্রমে ফসল (রোটেশন)', bin: 'cultural' },
  { label: 'সেচ ব্যবস্থাপনা', bin: 'cultural' },
  { label: 'পার্চিং (ডাল পোতা)', bin: 'biological' },
  { label: 'হাঁস পালন', bin: 'biological' },
  { label: 'বন্ধু পোকা সংরক্ষণ', bin: 'biological' },
  { label: 'জৈব বালাইনাশক', bin: 'biological' },
  { label: 'নির্দিষ্ট মাত্রায় কীটনাশক', bin: 'chemical' },
  { label: 'সিস্টেমিক ইনসেকটিসাইড', bin: 'chemical' },
];
