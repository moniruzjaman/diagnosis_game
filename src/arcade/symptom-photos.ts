/**
 * src/arcade/symptom-photos.ts — উপসর্গের চিত্র হ্যান্ডবুক (real symptom photographs)
 *
 * 108 real field photographs of the 22 symptom types from the appendix-5
 * visual handbook ("উপসর্গের চিত্র হ্যান্ডবুক", book pages ৯৩–১১৪) of
 * উদ্ভিদ রোগনির্ণয় ফিল্ড গাইড — the Bangla adaptation of the CABI
 * Plantwise Diagnostic Field Guide (moniruzjaman/diagnostic-field-guide).
 *
 * Licence: the source book is distributed CC BY-NC 4.0 (© CAB International
 * 2015 / Plantwise); these educational copies keep the same terms —
 * reproduction for educational, non-commercial purposes with the source
 * fully acknowledged. Each entry carries its book page so every game
 * surface can cite exactly where the photo comes from.
 *
 * Files live in public/symptom-photos/ and are served (and runtime-cached
 * by the service worker) on demand rather than precached at install, so the
 * offline shell stays small. The schematic SVG layer (symptom-art.tsx)
 * remains the fallback for concepts without a real referent.
 */

/** The handbook's own 8 cause groups (বইয়ের ৮টি কারণগোষ্ঠী). */
export type PhotoGroupId =
  | 'fungal' | 'bacterial' | 'viral' | 'phytoplasma'
  | 'insect' | 'mite' | 'nutrition' | 'abiotic';

export interface PhotoGroup {
  id: PhotoGroupId;
  labelBn: string;
  emoji: string;
  /** Which Crop Doctor Wizard cause group (wizard-data.ts CauseId) this photo group maps to. */
  wizardCause: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutrition' | 'water' | 'weather';
}

export const PHOTO_GROUPS: PhotoGroup[] = [
  { id: 'fungal', labelBn: 'ছত্রাক', emoji: '🍄', wizardCause: 'fungal' },
  { id: 'bacterial', labelBn: 'ব্যাকটেরিয়া', emoji: '🦠', wizardCause: 'bacterial' },
  { id: 'viral', labelBn: 'ভাইরাস', emoji: '🧬', wizardCause: 'viral' },
  { id: 'phytoplasma', labelBn: 'ফাইটোপ্লাজমা', emoji: '🧪', wizardCause: 'viral' },
  { id: 'insect', labelBn: 'পোকামাকড়', emoji: '🐛', wizardCause: 'pest' },
  { id: 'mite', labelBn: 'মাইট', emoji: '🕷️', wizardCause: 'pest' },
  { id: 'nutrition', labelBn: 'পুষ্টি ঘাটতি', emoji: '🍂', wizardCause: 'nutrition' },
  { id: 'abiotic', labelBn: 'ভৌতিক / পানি-খরা', emoji: '🌡️', wizardCause: 'weather' },
];

/** One real handbook photograph. */
export interface SymptomPhoto {
  id: string;
  /** File name inside public/symptom-photos/. */
  file: string;
  /** One of the 22 handbook symptom types. */
  type: string;
  /** Which sample of that type (১, ২, …) this is. */
  sample: number;
  titleBn: string;
  captionBn: string;
  cropsBn: string;
  group: PhotoGroupId;
  /** Page in the source book (মূল বইয়ের পৃষ্ঠা-নম্বর) for citation. */
  bookPage: number;
}

export const SYMPTOM_PHOTOS: SymptomPhoto[] = [
  {
    id: 'dieback-1', file: 'dieback-1.jpg', type: 'dieback', sample: 1,
    titleBn: 'বট্রিওসফেরিয়ার ডাইব্যাক (ডগা মরা রোগ)', captionBn: 'ডাল বা গাছের একদম শীর্ষভাগ থেকে শুকিয়ে নিচের কাষ্ঠল অংশের দিকে মরে আসা। আক্রান্ত ডালের ছলকা গাঢ় বাদামী রঙ ধারণ করে।', cropsBn: 'অ্যাভোকাডো, লেবু ও আম',
    group: 'fungal', bookPage: 97,
  },
  {
    id: 'dieback-2', file: 'dieback-2.jpg', type: 'dieback', sample: 2,
    titleBn: 'বট্রিওসফেরিয়ার ডাইব্যাক (ডগা মরা রোগ)', captionBn: 'আক্রান্ত ডালের ছলকা গাঢ় বাদামী রঙের দাগ এবং টিস্যুর পচন লক্ষ্য করা যাচ্ছে। ডালের কাটা অংশে ভেতরকার বাদামী রঙ দৃশ্যমান।', cropsBn: 'অ্যাভোকাডো, লেবু ও আম',
    group: 'fungal', bookPage: 97,
  },
  {
    id: 'dieback-3', file: 'dieback-3.jpg', type: 'dieback', sample: 3,
    titleBn: 'বট্রিওসফেরিয়ার ডাইব্যাক (ডগা মরা রোগ)', captionBn: 'ডাইব্যাকের প্রভাবে ডালের পূর্ণ দৈর্ঘ্য জুড়ে শুকনো এবং ভঙ্গুর দেখাচ্ছে। পাতাগুলো শুকিয়ে পড়ছে।', cropsBn: 'অ্যাভোকাডো, লেবু ও আম',
    group: 'fungal', bookPage: 97,
  },
  {
    id: 'dieback-4', file: 'dieback-4.jpg', type: 'dieback', sample: 4,
    titleBn: 'বট্রিওসফেরিয়ার ডাইব্যাক (ডগা মরা রোগ)', captionBn: 'ডালের কাটা মুখে ভেতরে বাদামী রঙের দাগ এবং টিস্যু নষ্ট হওয়ার লক্ষণ দৃশ্যমান। শীর্ষ অংশ সম্পূর্ণ শুকিয়ে গেছে।', cropsBn: 'অ্যাভোকাডো, লেবু ও আম',
    group: 'fungal', bookPage: 97,
  },
  {
    id: 'leaf-spot-1', file: 'leaf-spot-1.jpg', type: 'leaf-spot', sample: 1,
    titleBn: 'কাসাভার বাদামী পাতার দাগ (সারকোস্পোরা)', captionBn: 'গাঢ় সবুজ কাসাভার পাতার ওপর সুস্পষ্ট গোলাকার বাদামী দাগের স্পষ্ট বৈসাদৃশ্য। দাগগুলের কিনারা গাঢ় বাদামী, কেন্দ্র হালকা।', cropsBn: 'কাসাভা (শিমুল আলু)',
    group: 'fungal', bookPage: 99,
  },
  {
    id: 'leaf-spot-2', file: 'leaf-spot-2.jpg', type: 'leaf-spot', sample: 2,
    titleBn: 'কাসাভার বাদামী পাতার দাগ (সারকোস্পোরা)', captionBn: 'কাসাভার পাতায় গোলাকার বাদামী দাগ যেগুলির মধ্যে হালকা রঙের কেন্দ্র আছে। দাগগুলি পাতার কর্ণশিরা বরাবর সাজানো।', cropsBn: 'কাসাভা (শিমুল আলু)',
    group: 'fungal', bookPage: 99,
  },
  {
    id: 'leaf-spot-3', file: 'leaf-spot-3.jpg', type: 'leaf-spot', sample: 3,
    titleBn: 'কাসাভার বাদামী পাতার দাগ (সারকোস্পোরা)', captionBn: 'পাতার ওপর লালচে-বাদামী দাগ যেগুলি ধীরে ধীরে বৃদ্ধি পায়। দাগগুলের আকার অসম এবং ছড়িয়ে আছে।', cropsBn: 'কাসাভা (শিমুল আলু)',
    group: 'fungal', bookPage: 99,
  },
  {
    id: 'leaf-spot-4', file: 'leaf-spot-4.jpg', type: 'leaf-spot', sample: 4,
    titleBn: 'কাসাভার বাদামী পাতার দাগ (সারকোস্পোরা)', captionBn: 'কাসাভার পাতার ওপর সুস্পষ্ট গোলাকার বাদামী দাগ যেগুলি থেকে ছত্রাকের 스포orable লক্ষ্য করা যাচ্ছে।', cropsBn: 'কাসাভা (শিমুল আলু)',
    group: 'fungal', bookPage: 99,
  },
  {
    id: 'rust-1', file: 'rust-1.jpg', type: 'rust', sample: 1,
    titleBn: 'ইউরোমাইসিস (শিমের মরিচা বা রাস্ট রোগ)', captionBn: 'পাতার ত্বক ফেটে বের হওয়া লালচে-বাদামী গুঁড়ো পাউডারের মতো উরেডিনিওস্পোর পাস্টুলস। শিমের পাতায় ছড়িয়ে আছে।', cropsBn: 'শিম ও ডাল ফসল',
    group: 'fungal', bookPage: 100,
  },
  {
    id: 'rust-2', file: 'rust-2.jpg', type: 'rust', sample: 2,
    titleBn: 'ইউরোমাইসিস (শিমের মরিচা বা রাস্ট রোগ)', captionBn: 'উরেডিনিওস্পোর পাস্টুলস পাতার উভয় পিঠে সাজানো। লালচে-বাদামী গুঁড়ো পাউডারের মতো ছড়িয়ে পড়েছে।', cropsBn: 'শিম ও ডাল ফসল',
    group: 'fungal', bookPage: 100,
  },
  {
    id: 'rust-3', file: 'rust-3.jpg', type: 'rust', sample: 3,
    titleBn: 'ইউরোমাইসিস (শিমের মরিচা বা রাস্ট রোগ)', captionBn: 'শিম ও ডাল ফসলের পাতায় লালচে-বাদামী গুঁড়ো পাউডারের মতো ছত্রাকজনিত পাস্টুলস দৃশ্যমান।', cropsBn: 'শিম ও ডাল ফসল',
    group: 'fungal', bookPage: 100,
  },
  {
    id: 'rust-4', file: 'rust-4.jpg', type: 'rust', sample: 4,
    titleBn: 'ইউরোমাইসিস (শিমের মরিচা বা রাস্ট রোগ)', captionBn: 'পাতার ত্বক ফেটে উরেডিনিওস্পোর বের হওয়া। গুঁড়ো পাউডার মতো দেখায়।', cropsBn: 'শিম ও ডাল ফসল',
    group: 'fungal', bookPage: 100,
  },
  {
    id: 'leaf-curl-1', file: 'leaf-curl-1.jpg', type: 'leaf-curl', sample: 1,
    titleBn: 'পাতার ফোস্কা ও অমসৃণ কুঁচকানো (ট্যাফরিনা / ভাইরাস)', captionBn: 'পাতার টিস্যুর অনিয়মিত স্ফীতির কারণে পাতা অসমান ও ফোস্কার মতো ফুলে থাকা। পাতার ত্বক বিকৃত।', cropsBn: 'পিচ ফল, মরিচ ও টমেটো',
    group: 'fungal', bookPage: 102,
  },
  {
    id: 'leaf-curl-2', file: 'leaf-curl-2.jpg', type: 'leaf-curl', sample: 2,
    titleBn: 'পাতার ফোস্কা ও অমসৃণ কুঁচকানো (ট্যাফরিনা / ভাইরাস)', captionBn: 'ট্যাফরিনা বা ভাইরাসজনিত অঙ্গ বিকৃতির কারণে পাতার পৃষ্ঠা অমসৃণ ও কুঁচকানো দৃশ্যমান।', cropsBn: 'পিচ ফল, মরিচ ও টমেটো',
    group: 'fungal', bookPage: 102,
  },
  {
    id: 'leaf-curl-3', file: 'leaf-curl-3.jpg', type: 'leaf-curl', sample: 3,
    titleBn: 'পাতার ফোস্কা ও অমসৃণ কুঁচকানো (ট্যাফরিনা / ভাইরাস)', captionBn: 'পাতার টিস্যু অনিয়মিতভাবে স্ফীত হয়ে পাতা ফুলে ওঠা এবং তার আকৃতি বিকৃত।', cropsBn: 'পিচ ফল, মরিচ ও টমেটো',
    group: 'fungal', bookPage: 102,
  },
  {
    id: 'leaf-curl-4', file: 'leaf-curl-4.jpg', type: 'leaf-curl', sample: 4,
    titleBn: 'পাতার ফোস্কা ও অমসৃণ কুঁচকানো (ট্যাফরিনা / ভাইরাস)', captionBn: 'ভাইরাসজনিত লক্ষণের ফলে পাতার টিস্যুর অনিয়মিত স্ফীতি, পাতা বিকৃত ও ফোস্কার মতো।', cropsBn: 'পিচ ফল, মরিচ ও টমেটো',
    group: 'fungal', bookPage: 102,
  },
  {
    id: 'witches-broom-1', file: 'witches-broom-1.jpg', type: 'witches-broom', sample: 1,
    titleBn: 'উইচেস ব্রুম বা ঝাঁটার মতো কাণ্ডের অস্বাভাবিক বৃদ্ধি', captionBn: 'ডগার বৃদ্ধি বিন্দু ভেঙে শত শত ক্ষুদ্র প্রতিযোগিতামূলক কাণ্ডের ঝাঁটায় পরিণত হওয়া। ক্ষুদ্র পাতার ঘন গুচ্ছ।', cropsBn: 'কোকো ও ঝোপঝাড়',
    group: 'fungal', bookPage: 107,
  },
  {
    id: 'witches-broom-2', file: 'witches-broom-2.jpg', type: 'witches-broom', sample: 2,
    titleBn: 'উইচেস ব্রুম বা ঝাঁটার মতো কাণ্ডের অস্বাভাবিক বৃদ্ধি', captionBn: 'ক্ষুদ্র পাতার নিবিড় ঘন গুচ্ছ যেগুলি ঝাঁটার মতো দেখায়। কোনো পচনশীল দাগ ছাড়াই ছড়ানো।', cropsBn: 'কোকো ও ঝোপঝাড়',
    group: 'fungal', bookPage: 107,
  },
  {
    id: 'witches-broom-3', file: 'witches-broom-3.jpg', type: 'witches-broom', sample: 3,
    titleBn: 'উইচেস ব্রুম বা ঝাঁটার মতো কাণ্ডের অস্বাভাবিক বৃদ্ধি', captionBn: 'ফাইটোপ্লাজমা জনিত কাণ্ডের অনিয়মিত বৃদ্ধি, ডগা থেকে ক্ষুদ্র পাতার ঝাঁটা গুচ্ছ তৈরি হয়েছে।', cropsBn: 'কোকো ও ঝোপঝাড়',
    group: 'fungal', bookPage: 107,
  },
  {
    id: 'witches-broom-4', file: 'witches-broom-4.jpg', type: 'witches-broom', sample: 4,
    titleBn: 'উইচেস ব্রুম বা ঝাঁটার মতো কাণ্ডের অস্বাভাবিক বৃদ্ধি', captionBn: 'ক্ষুদ্র পাতার ঘন গুচ্ছ যেগুলি কাণ্ডের একাধিক পয়েন্টে থেকে দেখা যাচ্ছে। মাকড় নেই।', cropsBn: 'কোকো ও ঝোপঝাড়',
    group: 'fungal', bookPage: 107,
  },
  {
    id: 'powdery-mildew-1', file: 'powdery-mildew-1.jpg', type: 'powdery-mildew', sample: 1,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'সরাসরি চোখে দৃশ্যমান ছত্রাকের উপস্থিতি: সাদা পাউডারের আবরণ বা কালো কয়লার মতো সুটি মোল্ড। পাতার পৃষ্ঠা ঢাকা।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-2', file: 'powdery-mildew-2.jpg', type: 'powdery-mildew', sample: 2,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'পাতার ওপর সাদা গুঁড়ো পাউডারের আবরণ দৃশ্যমান। ছত্রাকের হারফা পাতার ত্বকে লিপ্ত।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-3', file: 'powdery-mildew-3.jpg', type: 'powdery-mildew', sample: 3,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'কালো কয়লার মতো সুটি মোল্ড পাতার ওপর জমে আছে। ছত্রাকের কালো স্ক্লেরোথিয়াম দৃশ্যমান।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-4', file: 'powdery-mildew-4.jpg', type: 'powdery-mildew', sample: 4,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'পাতার ওপর ছত্রাকের সাদা বা কালো আবরণ লক্ষ্য করা যাচ্ছে। পাতার পৃষ্ঠা ঢাকা।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-5', file: 'powdery-mildew-5.jpg', type: 'powdery-mildew', sample: 5,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'পাউডারি মিলডিউ ছত্রাক পাতার ওপর সাদা গুঁড়ো ছড়িয়ে আছে।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-6', file: 'powdery-mildew-6.jpg', type: 'powdery-mildew', sample: 6,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'সুটি মোল্ড পাতার ওপর কালো চাদুর মতো আবরণ তৈরি করেছে। পাতা ক্ষতিগ্রস্ত।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-7', file: 'powdery-mildew-7.jpg', type: 'powdery-mildew', sample: 7,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'পাতার পৃষ্ঠা ছত্রাকের সাদা আবরণে ঢাকা। পাতার রং হালকা হয়ে আসছে।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-8', file: 'powdery-mildew-8.jpg', type: 'powdery-mildew', sample: 8,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'কালো সুটি মোল্ড পাতার ওপর গাঢ় কালো চাদুর মতো আবরণ দৃশ্যমান। পাতা ক্ষতিগ্রস্ত।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'powdery-mildew-9', file: 'powdery-mildew-9.jpg', type: 'powdery-mildew', sample: 9,
    titleBn: 'পাতার বহিরাবরণে দৃশ্যমান পরজীবী (পাউডারি মিলডিউ / সুটি মোল্ড)', captionBn: 'পাতার ওপর ছত্রাকের গুঁড়ো আবরণ দৃশ্যমান, যা পাতার ফটোসিন্থেসিস বাধা দিচ্ছে।', cropsBn: 'লাউ-কুমড়ো, লেবু, আম ও গোলাপ',
    group: 'fungal', bookPage: 108,
  },
  {
    id: 'canker-1', file: 'canker-1.jpg', type: 'canker', sample: 1,
    titleBn: 'চেরি ও ব্লুবেরির কাণ্ডে ব্যাকটেরিয়া ও ছত্রাকের গভীর ক্ষত (ক্যাঙ্কার)', captionBn: 'কাষ্ঠল কাণ্ডে দেবে যাওয়া গভীর ক্ষত এবং তার চারপাশের টিস্যু ফুলে শক্ত হয়ে উঠেছে। ক্যানসারের চিহ্ন।', cropsBn: 'চেরি, ব্লুবেরি ও ফলগাছ',
    group: 'fungal', bookPage: 109,
  },
  {
    id: 'canker-2', file: 'canker-2.jpg', type: 'canker', sample: 2,
    titleBn: 'চেরি ও ব্লুবেরির কাণ্ডে ব্যাকটেরিয়া ও ছত্রাকের গভীর ক্ষত (ক্যাঙ্কার)', captionBn: 'চেরি ও ব্লুবেরির কাণ্ডে ব্যাকটেরিয়া ও ছত্রাকের গভীর ক্ষত। ক্ষতের কিনারা গাঢ় বাদামী।', cropsBn: 'চেরি, ব্লুবেরি ও ফলগাছ',
    group: 'fungal', bookPage: 109,
  },
  {
    id: 'canker-3', file: 'canker-3.jpg', type: 'canker', sample: 3,
    titleBn: 'চেরি ও ব্লুবেরির কাণ্ডে ব্যাকটেরিয়া ও ছত্রাকের গভীর ক্ষত (ক্যাঙ্কার)', captionBn: 'ক্যান্সার ক্ষত কাণ্ডের ছলকা ভেদ করে ভেতরে ঢুকে গেছে। টিস্যু পচনশীল।', cropsBn: 'চেরি, ব্লুবেরি ও ফলগাছ',
    group: 'fungal', bookPage: 109,
  },
  {
    id: 'canker-4', file: 'canker-4.jpg', type: 'canker', sample: 4,
    titleBn: 'চেরি ও ব্লুবেরির কাণ্ডে ব্যাকটেরিয়া ও ছত্রাকের গভীর ক্ষত (ক্যাঙ্কার)', captionBn: 'কাষ্ঠল কাণ্ডে দেবে যাওয়া গভীর ক্ষত, চারপাশের টিস্যু ফুলে শক্ত হয়ে উঠেছে। রঙ গাঢ় বাদামী।', cropsBn: 'চেরি, ব্লুবেরি ও ফলগাছ',
    group: 'fungal', bookPage: 109,
  },
  {
    id: 'soft-rot-1', file: 'soft-rot-1.jpg', type: 'soft-rot', sample: 1,
    titleBn: 'নরম দুর্গন্ধযুক্ত ও পিচ্ছিল পচন (সফট রট)', captionBn: 'ভেতরের মাংসল টিস্যু গলে নরম ও পিচ্ছিল হয়ে দুর্গন্ধযুক্ত পচনে রূপ নেওয়া। বাড়তি আর্দ্রতার সাথে সম্পর্কিত।', cropsBn: 'মিষ্টি আলু, টমেটো ও মূল ফসল',
    group: 'fungal', bookPage: 112,
  },
  {
    id: 'soft-rot-2', file: 'soft-rot-2.jpg', type: 'soft-rot', sample: 2,
    titleBn: 'নরম দুর্গন্ধযুক্ত ও পিচ্ছিল পচন (সফট রট)', captionBn: 'ব্যাকটেরিয়াজনিত সফট রট, টিস্যু নরম ও পিচ্ছিল হয়ে দুর্গন্ধ ছড়াচ্ছে। আক্রান্ত অংশ পচে গেছে।', cropsBn: 'মিষ্টি আলু, টমেটো ও মূল ফসল',
    group: 'fungal', bookPage: 112,
  },
  {
    id: 'soft-rot-3', file: 'soft-rot-3.jpg', type: 'soft-rot', sample: 3,
    titleBn: 'নরম দুর্গন্ধযুক্ত ও পিচ্ছিল পচন (সফট রট)', captionBn: 'দুর্গন্ধযুক্ত ও পিচ্ছিল পচন, ভেতরের টিস্যু সম্পূর্ণভাবে নষ্ট হয়ে গেছে। আর্দ্র আবহাওয়ার সাথে সম্পর্কিত।', cropsBn: 'মিষ্টি আলু, টমেটো ও মূল ফসল',
    group: 'fungal', bookPage: 112,
  },
  {
    id: 'soft-rot-4', file: 'soft-rot-4.jpg', type: 'soft-rot', sample: 4,
    titleBn: 'নরম দুর্গন্ধযুক্ত ও পিচ্ছিল পচন (সফট রট)', captionBn: 'নরম দুর্গন্ধযুক্ত ও পিচ্ছিল পচন, টিস্যু গলে নরম হয়ে গেছে। দুর্গন্ধ তীব্র।', cropsBn: 'মিষ্টি আলু, টমেটো ও মূল ফসল',
    group: 'fungal', bookPage: 112,
  },
  {
    id: 'vascular-wilt-1', file: 'vascular-wilt-1.jpg', type: 'vascular-wilt', sample: 1,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'কাণ্ড লম্বালম্বিভাবে চিরলে ভেতরের পরিবহন নালীতে অবিচ্ছিন্ন বাদামে বা লালচে দাগ দেখা যাচ্ছে। কেলার পাতা শুকিয়ে পড়ছে।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'vascular-wilt-2', file: 'vascular-wilt-2.jpg', type: 'vascular-wilt', sample: 2,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম নালীতে বাদামী দাগ তৈরি করছে। কাণ্ডের ভেতর রঙ পরিবর্তন দৃশ্যমান।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'vascular-wilt-3', file: 'vascular-wilt-3.jpg', type: 'vascular-wilt', sample: 3,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'উদ্ভিদের কাণ্ডের নলিকাগুলিতে জল প্রবাহিত হতে বাধা দিচ্ছে। পাতা শুকিয়ে পড়ছে। নালীতে বাদামী দাগ।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'vascular-wilt-4', file: 'vascular-wilt-4.jpg', type: 'vascular-wilt', sample: 4,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'কাণ্ডকে কেটে দেখলে ভেতরে লালচে বা বাদামী রঙের দাগ দৃশ্যমান। পরিবহন নালী আক্রান্ত।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'vascular-wilt-5', file: 'vascular-wilt-5.jpg', type: 'vascular-wilt', sample: 5,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম রোগের লক্ষণ, কাণ্ডের ভেতর বাদামী দাগ দেখা যাচ্ছে।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'vascular-wilt-6', file: 'vascular-wilt-6.jpg', type: 'vascular-wilt', sample: 6,
    titleBn: 'ফিউজেরিয়াম ও ভার্টিসিলিয়াম ঘটিত পরিবহন নালীর বাদামী দাগ', captionBn: 'পাতা শুকিয়ে পড়ছে, কাণ্ডের ভেতর পরিবহন নালীতে বাদামী দাগ দেখা যাচ্ছে।', cropsBn: 'টমেটো, তুলা, কলা ও আলু',
    group: 'fungal', bookPage: 113,
  },
  {
    id: 'root-knot-1', file: 'root-knot-1.jpg', type: 'root-knot', sample: 1,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড় ও ডালপালায় গোল ও অসমান বিকৃত টিউমার বা নডিউল গঠন। নেমাটোড ও ব্যাকটেরিয়া সৃষ্ট।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'root-knot-2', file: 'root-knot-2.jpg', type: 'root-knot', sample: 2,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড়ে গোল টিউমার বা নডিউল গঠন হয়েছে, যা জিঙে ওঠা ও শক্ত। উদ্ভিদের বৃদ্ধি বাঁধা।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'root-knot-3', file: 'root-knot-3.jpg', type: 'root-knot', sample: 3,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড় ও ডালপালায় গোল ও অসমান বিকৃত টিউমার বা নডিউল গঠন। নোডুলের আকার ভিন্ন ভিন্ন।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'root-knot-4', file: 'root-knot-4.jpg', type: 'root-knot', sample: 4,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল, গোল টিউমার দৃশ্যমান।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'root-knot-5', file: 'root-knot-5.jpg', type: 'root-knot', sample: 5,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড় ও ডালপালায় গোল ও অসমান বিকৃত টিউমার বা নডিউল গঠন। ডালপালায়ও ডিম্বাকার দাগ।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'root-knot-6', file: 'root-knot-6.jpg', type: 'root-knot', sample: 6,
    titleBn: 'শিকড়ের নট নেমাটোড ও কাষ্ঠল কাণ্ডের ক্রাউন গল', captionBn: 'শিকড়ে ও ডালপালায় গোল ও অসমান বিকৃত টিউমার বা নডিউল গঠন। নোডুল গাঢ় বাদামী রঙের।', cropsBn: 'শাকসবজি, শিকড় ও কাষ্ঠল ডাল',
    group: 'bacterial', bookPage: 111,
  },
  {
    id: 'fire-blight-1', file: 'fire-blight-1.jpg', type: 'fire-blight', sample: 1,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'পুরো গাছের বাকি অংশ সুস্থ থাকা সত্ত্বেও নির্দিষ্ট একটি ডালের পাতা হঠাৎ আগুনের মতো শুকিয়ে যাওয়া।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'fire-blight-2', file: 'fire-blight-2.jpg', type: 'fire-blight', sample: 2,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ, ডাল পুঁঠ জ্বলন্তের মতো শুকিয়ে গেছে।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'fire-blight-3', file: 'fire-blight-3.jpg', type: 'fire-blight', sample: 3,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'একটি ডালের পাতা হঠাৎ আগুনের মতো শুকিয়ে যাওয়া, বাকি গাছ সুস্থ। অগ্নিদগ্ধ চেহারা।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'fire-blight-4', file: 'fire-blight-4.jpg', type: 'fire-blight', sample: 4,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'ফায়ার ব্লাইট রোগের লক্ষণ, ডাল পুঁঠ অগ্নিদগ্ধের মতো শুকিয়ে গেছে, পাতা শুকিয়ে পড়ছে।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'fire-blight-5', file: 'fire-blight-5.jpg', type: 'fire-blight', sample: 5,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'পুরো গাছের বাকি অংশ সুস্থ থাকা সত্ত্বেও নির্দিষ্ট একটি ডালের পাতা হঠাৎ আগুনের মতো শুকিয়ে যাওয়া।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'fire-blight-6', file: 'fire-blight-6.jpg', type: 'fire-blight', sample: 6,
    titleBn: 'ফায়ার ব্লাইট ও কফির শাখায় হঠাৎ শুকিয়ে যাওয়া রোগ', captionBn: 'ডাল পুঁঠ অগ্নিদগ্ধের মতো শুকিয়ে গেছে, পাতা শুকিয়ে পড়ছে, ফায়ার ব্লাইট লক্ষণ।', cropsBn: 'নাশপাতি, আপেল ও কফি',
    group: 'bacterial', bookPage: 114,
  },
  {
    id: 'leaf-streak-1', file: 'leaf-streak-1.jpg', type: 'leaf-streak', sample: 1,
    titleBn: 'কলার স্ট্রিক ভাইরাস ও দানাদার ফসলের রেখা রোগ', captionBn: 'পাতার সমান্তরাল শিরা বরাবর হলুদ ও বাদামী লম্বাটে দাগ বা রেখার সৃষ্টি। কলার পাতায় দৃশ্যমান।', cropsBn: 'কলা ও ঘাসজাতীয় ফসল',
    group: 'viral', bookPage: 98,
  },
  {
    id: 'leaf-streak-2', file: 'leaf-streak-2.jpg', type: 'leaf-streak', sample: 2,
    titleBn: 'কলার স্ট্রিক ভাইরাস ও দানাদার ফসলের রেখা রোগ', captionBn: 'কলার পাতার ওপর হলুদ ও বাদামী লম্বাটে দাগ, শিরা বরাবর সাজানো। ভাইরাসজনিত।', cropsBn: 'কলা ও ঘাসজাতীয় ফসল',
    group: 'viral', bookPage: 98,
  },
  {
    id: 'leaf-streak-3', file: 'leaf-streak-3.jpg', type: 'leaf-streak', sample: 3,
    titleBn: 'কলার স্ট্রিক ভাইরাস ও দানাদার ফসলের রেখা রোগ', captionBn: 'পাতার সমান্তরাল শিরা বরাবর হলুদ ও বাদামী লম্বাটে দাগ বা রেখার সৃষ্টি, দাগ গাঢ়।', cropsBn: 'কলা ও ঘাসজাতীয় ফসল',
    group: 'viral', bookPage: 98,
  },
  {
    id: 'leaf-streak-4', file: 'leaf-streak-4.jpg', type: 'leaf-streak', sample: 4,
    titleBn: 'কলার স্ট্রিক ভাইরাস ও দানাদার ফসলের রেখা রোগ', captionBn: 'কলার স্ট্রিক ভাইরাস লক্ষণ, পাতার ওপর হলুদ ও বাদামী লম্বাটে দাগ, শিরা বরাবর।', cropsBn: 'কলা ও ঘাসজাতীয় ফসল',
    group: 'viral', bookPage: 98,
  },
  {
    id: 'mosaic-1', file: 'mosaic-1.jpg', type: 'mosaic', sample: 1,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'উজ্জ্বল হলুদ ও সবুজ রঙের বুটিদার মোজাইক এবং পাতার ফলক অসমভাবে বাঁকা হওয়া।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'mosaic-2', file: 'mosaic-2.jpg', type: 'mosaic', sample: 2,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'কাসাভার পাতায় উজ্জ্বল হলুদ ও সবুজ রঙের বুটিদার মোজাইক, পাতার ফলক বাঁকা।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'mosaic-3', file: 'mosaic-3.jpg', type: 'mosaic', sample: 3,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'ভাইরাসজনিত মোজাইক, পাতার ওপর হলুদ ও সবুজ রঙের বুটি, ফলক অসমভাবে বাঁকা।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'mosaic-4', file: 'mosaic-4.jpg', type: 'mosaic', sample: 4,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি), পাতার ওপর হলুদ ও সবুজ রঙের বুটিদার মোজাইক।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'mosaic-5', file: 'mosaic-5.jpg', type: 'mosaic', sample: 5,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'পাতার ফলক অসমভাবে বাঁকা হওয়া, হলুদ ও সবুজ রঙের বুটিদার মোজাইক দৃশ্যমান।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'mosaic-6', file: 'mosaic-6.jpg', type: 'mosaic', sample: 6,
    titleBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি)', captionBn: 'কাসাভা মোজাইক ভাইরাস (সিএমডি) নমুনা ৬, পাতার ওপর হলুদ ও সবুজ রঙের বুটিদার মোজাইক।', cropsBn: 'কাসাভা',
    group: 'viral', bookPage: 105,
  },
  {
    id: 'little-leaf-1', file: 'little-leaf-1.jpg', type: 'little-leaf', sample: 1,
    titleBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ', captionBn: 'কোনো পচনশীল দাগ ছাড়াই অত্যন্ত ক্ষুদ্র পাতার নিবিড় ঘন গুচ্ছ।', cropsBn: 'তুঁত, বেগুন ও আগাছা',
    group: 'phytoplasma', bookPage: 104,
  },
  {
    id: 'little-leaf-2', file: 'little-leaf-2.jpg', type: 'little-leaf', sample: 2,
    titleBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ', captionBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ, কোনো পচনশীল দাগ ছাড়াই।', cropsBn: 'তুঁত, বেগুন ও আগাছা',
    group: 'phytoplasma', bookPage: 104,
  },
  {
    id: 'little-leaf-3', file: 'little-leaf-3.jpg', type: 'little-leaf', sample: 3,
    titleBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ', captionBn: 'অত্যন্ত ক্ষুদ্র পাতার নিবিড় ঘন গুচ্ছ, কোনো পচনশীল দাগ ছাড়াই ফাইটোপ্লাজমা লক্ষণ।', cropsBn: 'তুঁত, বেগুন ও আগাছা',
    group: 'phytoplasma', bookPage: 104,
  },
  {
    id: 'little-leaf-4', file: 'little-leaf-4.jpg', type: 'little-leaf', sample: 4,
    titleBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ', captionBn: 'ফাইটোপ্লাজমা জনিত ক্ষুদ্রাকৃতির পাতার গুচ্ছ, পাতার সংখ্যা অনেক, ঘন গুচ্ছ।', cropsBn: 'তুঁত, বেগুন ও আগাছা',
    group: 'phytoplasma', bookPage: 104,
  },
  {
    id: 'leaf-chewing-1', file: 'leaf-chewing-1.jpg', type: 'leaf-chewing', sample: 1,
    titleBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত', captionBn: 'পাতার অংশবিশেষ ও কিনারা দাঁতের মতো খুবলে খাওয়া এবং পাশে পোকার মল (ফ্রাস) থাকা। শাকসবজিতে দৃশ্যমান।', cropsBn: 'শাকসবজি, ডাল ও ভুট্টা',
    group: 'insect', bookPage: 101,
  },
  {
    id: 'leaf-chewing-2', file: 'leaf-chewing-2.jpg', type: 'leaf-chewing', sample: 2,
    titleBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত', captionBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত, পাতার কিনারা দাঁতের মতো খুবলে খাওয়া।', cropsBn: 'শাকসবজি, ডাল ও ভুট্টা',
    group: 'insect', bookPage: 101,
  },
  {
    id: 'leaf-chewing-3', file: 'leaf-chewing-3.jpg', type: 'leaf-chewing', sample: 3,
    titleBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত', captionBn: 'পাতার অংশবিশেষ ও কিনারা দাঁতের মতো খুবলে খাওয়া এবং পাশে পোকার মল (ফ্রাস) থাকা।', cropsBn: 'শাকসবজি, ডাল ও ভুট্টা',
    group: 'insect', bookPage: 101,
  },
  {
    id: 'leaf-chewing-4', file: 'leaf-chewing-4.jpg', type: 'leaf-chewing', sample: 4,
    titleBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত', captionBn: 'লেদা পোকা ও গুবরে পোকার পাতা চিবিয়ে খাওয়ার ক্ষত, পাতার কিনারা দাঁতের মতো খুবলে খাওয়া, ফ্রাস দৃশ্যমান।', cropsBn: 'শাকসবজি, ডাল ও ভুট্টা',
    group: 'insect', bookPage: 101,
  },
  {
    id: 'stem-boring-1', file: 'stem-boring-1.jpg', type: 'stem-boring', sample: 1,
    titleBn: 'কলার বিটল পোকার কাণ্ড ছিদ্রকরণ ও ফ্রাস নির্গমন', captionBn: 'কলার কাণ্ডে পরিষ্কার গোল ছিদ্র এবং ভেতর থেকে করাতের গুঁড়োর মতো মল বের হচ্ছে। কলার বিটল পোকার আক্রমণ।', cropsBn: 'কলা',
    group: 'insect', bookPage: 110,
  },
  {
    id: 'stem-boring-2', file: 'stem-boring-2.jpg', type: 'stem-boring', sample: 2,
    titleBn: 'কলার বিটল পোকার কাণ্ড ছিদ্রকরণ ও ফ্রাস নির্গমন', captionBn: 'কলার কাণ্ডে পরিষ্কার গোল ছিদ্র এবং ভেতর থেকে করাতের গুঁড়োর মতো মল নির্গমন।', cropsBn: 'কলা',
    group: 'insect', bookPage: 110,
  },
  {
    id: 'stem-boring-3', file: 'stem-boring-3.jpg', type: 'stem-boring', sample: 3,
    titleBn: 'কলার বিটল পোকার কাণ্ড ছিদ্রকরণ ও ফ্রাস নির্গমন', captionBn: 'কলার বিটল পোকার কাণ্ড ছিদ্রকরণ ও ফ্রাস নির্গমন, গোল ছিদ্র দৃশ্যমান।', cropsBn: 'কলা',
    group: 'insect', bookPage: 110,
  },
  {
    id: 'stem-boring-4', file: 'stem-boring-4.jpg', type: 'stem-boring', sample: 4,
    titleBn: 'কলার বিটল পোকার কাণ্ড ছিদ্রকরণ ও ফ্রাস নির্গমন', captionBn: 'কলার কাণ্ডে পরিষ্কার গোল ছিদ্র এবং ভেতর থেকে করাতের গুঁড়োর মতো মল বের হচ্ছে।', cropsBn: 'কলা',
    group: 'insect', bookPage: 110,
  },
  {
    id: 'mite-distortion-1', file: 'mite-distortion-1.jpg', type: 'mite-distortion', sample: 1,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'পাতা ও কচি ফল অদ্ভুতভাবে দুমড়ে-মুচড়ে ও ফিতার মতো চিকন হয়ে বিকৃত হয়ে যাওয়া। মাকড় / হরমোন।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-2', file: 'mite-distortion-2.jpg', type: 'mite-distortion', sample: 2,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি, পাতা ও কচি ফল দুমড়ে-মুচ।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-3', file: 'mite-distortion-3.jpg', type: 'mite-distortion', sample: 3,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'পাতা ও কচি ফল অদ্ভুতভাবে দুমড়ে-মুচ ও ফিতার মতো চিকন হয়ে বিকৃত হয়ে যাওয়া।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-4', file: 'mite-distortion-4.jpg', type: 'mite-distortion', sample: 4,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'মাকড় / হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি, ফিতার মতো চিকন পাতা ও ফল।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-5', file: 'mite-distortion-5.jpg', type: 'mite-distortion', sample: 5,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'পাতা ও কচি ফল অদ্ভুতভাবে দুমড়ে-মুচ ও ফিতার মতো চিকন হয়ে বিকৃত হয়ে যাওয়া।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-6', file: 'mite-distortion-6.jpg', type: 'mite-distortion', sample: 6,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি, পাতা ও কচি ফল দুমড়ে-মুচ।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-7', file: 'mite-distortion-7.jpg', type: 'mite-distortion', sample: 7,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'পাতা ও কচি ফল অদ্ভুতভাবে দুমড়ে-মুচ ও ফিতার মতো চিকন হয়ে বিকৃত হয়ে যাওয়া।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-8', file: 'mite-distortion-8.jpg', type: 'mite-distortion', sample: 8,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'মাকড় / হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি, ফিতার মতো চিকন পাতা ও ফল।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'mite-distortion-9', file: 'mite-distortion-9.jpg', type: 'mite-distortion', sample: 9,
    titleBn: 'মাকড় ও হরমোন বিষক্রিয়াজনিত অঙ্গ বিকৃতি', captionBn: 'পাতা ও কচি ফল অদ্ভুতভাবে দুমড়ে-মুচ ও ফিতার মতো চিকন হয়ে বিকৃত হয়ে যাওয়া।', cropsBn: 'উদ্যান ও শাকসবজি',
    group: 'mite', bookPage: 103,
  },
  {
    id: 'chlorosis-1', file: 'chlorosis-1.jpg', type: 'chlorosis', sample: 1,
    titleBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া', captionBn: 'ক্লোরোফিল বিনষ্ট হয়ে পাতা সম্পূর্ণভাবে ফ্যাকাশে হলুদ বর্ণ ধারণ করা। মাঠ ফসলের পাতা।', cropsBn: 'মাঠ ফসল',
    group: 'nutrition', bookPage: 94,
  },
  {
    id: 'chlorosis-2', file: 'chlorosis-2.jpg', type: 'chlorosis', sample: 2,
    titleBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া', captionBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া, পাতার রং ফ্যাকাশে।', cropsBn: 'মাঠ ফসল',
    group: 'nutrition', bookPage: 94,
  },
  {
    id: 'chlorosis-3', file: 'chlorosis-3.jpg', type: 'chlorosis', sample: 3,
    titleBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া', captionBn: 'ক্লোরোফিল বিনষ্ট হয়ে পাতা সম্পূর্ণভাবে ফ্যাকাশে হলুদ वर्ण ধারণ করা। নাইট্রোজেন ঘাটতি।', cropsBn: 'মাঠ ফসল',
    group: 'nutrition', bookPage: 94,
  },
  {
    id: 'chlorosis-4', file: 'chlorosis-4.jpg', type: 'chlorosis', sample: 4,
    titleBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া', captionBn: 'সাধারণ ক্লোরোসিস ও নাইট্রোজেনের অভাবে পাতা হলুদ হওয়া, পাতার রং ফ্যাকাশে।', cropsBn: 'মাঠ ফসল',
    group: 'nutrition', bookPage: 94,
  },
  {
    id: 'purple-leaves-1', file: 'purple-leaves-1.jpg', type: 'purple-leaves', sample: 1,
    titleBn: 'ফসফরাসের অভাবে পাতায় বেগুনি ও লালচে অস্বাভাবিক রঙ', captionBn: 'ফসফরাস সংকটে পাতায় অ্যান্থোসায়ানিন জমে পাতার নিচে ও শিরায় গাঢ় বেগুনী রঙ ধারণ করা।', cropsBn: 'ভুট্টা, টমেটো ও বাঁধাকপি',
    group: 'nutrition', bookPage: 95,
  },
  {
    id: 'purple-leaves-2', file: 'purple-leaves-2.jpg', type: 'purple-leaves', sample: 2,
    titleBn: 'ফসফরাসের অভাবে পাতায় বেগুনি ও লালচে অস্বাভাবিক রঙ', captionBn: 'ফসফরাসের অভাবে পাতায় বেগুনী ও লালচে অস্বাভাবিক রঙ, পাতার নিচে ও শিরায় গাঢ় বেগুনী।', cropsBn: 'ভুট্টা, টমেটো ও বাঁধাকপি',
    group: 'nutrition', bookPage: 95,
  },
  {
    id: 'purple-leaves-3', file: 'purple-leaves-3.jpg', type: 'purple-leaves', sample: 3,
    titleBn: 'ফসফরাসের অভাবে পাতায় বেগুনি ও লালচে অস্বাভাবিক রঙ', captionBn: 'ফসফরাস সংকটে পাতায় অ্যান্থোসায়ানিন জমে পাতার নিচে ও শিরায় গাঢ় বেগুনী রঙ ধারণ করা।', cropsBn: 'ভুট্টা, টমেটো ও বাঁধাকপি',
    group: 'nutrition', bookPage: 95,
  },
  {
    id: 'purple-leaves-4', file: 'purple-leaves-4.jpg', type: 'purple-leaves', sample: 4,
    titleBn: 'ফসফরাসের অভাবে পাতায় বেগুনি ও লালচে অস্বাভাবিক রঙ', captionBn: 'ফসফরাসের অভাবে পাতায় বেগুনী ও লালচে অস্বাভাবিক রঙ, পাতার নিচে ও শিরায় গাঢ় বেগুনী।', cropsBn: 'ভুট্টা, টমেটো ও বাঁধাকপি',
    group: 'nutrition', bookPage: 95,
  },
  {
    id: 'purple-leaves-5', file: 'purple-leaves-5.jpg', type: 'purple-leaves', sample: 5,
    titleBn: 'ফসফরাসের অভাবে পাতায় বেগুনি ও লালচে অস্বাভাবিক রঙ', captionBn: 'ফসফরাস সংকটে পাতায় অ্যান্থোসায়ানিন জমে পাতার নিচে ও শিরায় গাঢ় বেগুনী রঙ ধারণ করা।', cropsBn: 'ভুট্টা, টমেটো ও বাঁধাকপি',
    group: 'nutrition', bookPage: 95,
  },
  {
    id: 'stunting-1', file: 'stunting-1.jpg', type: 'stunting', sample: 1,
    titleBn: 'শারীরবৃত্তীয় ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া', captionBn: 'গাছের স্বাভাবিক বয়স বাড়লেও উচ্চতা ও শাখা-প্রশাখা অস্বাভাবিক খর্বাকৃতি। দানাশস্য ও শাকসবজি।', cropsBn: 'দানাশস্য ও শাকসবজি',
    group: 'nutrition', bookPage: 96,
  },
  {
    id: 'stunting-2', file: 'stunting-2.jpg', type: 'stunting', sample: 2,
    titleBn: 'শারীরবৃত্তীয় ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া', captionBn: 'শারীরবৃত্তি ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া, উচ্চতা ও শাখা-প্রশাখা অস্বাভাবিক খর্বাকৃতি।', cropsBn: 'দানাশস্য ও শাকসবজি',
    group: 'nutrition', bookPage: 96,
  },
  {
    id: 'stunting-3', file: 'stunting-3.jpg', type: 'stunting', sample: 3,
    titleBn: 'শারীরবৃত্তীয় ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া', captionBn: 'গাছের স্বাভাবিক বয়স বাড়লেও উচ্চতা ও শাখা-প্রশাখা অস্বাভাবিক খর্বাকৃতি।', cropsBn: 'দানাশস্য ও শাকসবজি',
    group: 'nutrition', bookPage: 96,
  },
  {
    id: 'stunting-4', file: 'stunting-4.jpg', type: 'stunting', sample: 4,
    titleBn: 'শারীরবৃত্তীয় ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া', captionBn: 'শারীরবৃত্তি ও ভাইরাসজনিত গাছ খর্বাকৃতি হওয়া, উচ্চতা ও শাখা-প্রশাখা অস্বাভাবিক খর্বাকৃতি।', cropsBn: 'দানাশস্য ও শাকসবজি',
    group: 'nutrition', bookPage: 96,
  },
  {
    id: 'margin-burn-1', file: 'margin-burn-1.jpg', type: 'margin-burn', sample: 1,
    titleBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া (পটাসিয়াম ঘাটতি / খরা)', captionBn: 'পাতার ভেতরের অংশ অক্ষত রেখে ঠিক কিনারার চারপাশ পুড়ে মচমচে বাদামী হওয়া। পটাশিয়াম ঘাটতি / খরা।', cropsBn: 'ফলগাছ, ডাল ও দানাশস্য',
    group: 'nutrition', bookPage: 106,
  },
  {
    id: 'margin-burn-2', file: 'margin-burn-2.jpg', type: 'margin-burn', sample: 2,
    titleBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া (পটাসিয়াম ঘাটতি / খরা)', captionBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া, পাতার ভেতরের অংশ অক্ষত রাখে, কিনারার চারপাশ বাদামী।', cropsBn: 'ফলগাছ, ডাল ও দানাশস্য',
    group: 'nutrition', bookPage: 106,
  },
  {
    id: 'margin-burn-3', file: 'margin-burn-3.jpg', type: 'margin-burn', sample: 3,
    titleBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া (পটাসিয়াম ঘাটতি / খরা)', captionBn: 'পাতার ভেতরের অংশ অক্ষত রেখে ঠিক কিনারার চারপাশ পুড়ে মচমচে বাদামী হওয়া। পটাশিয়াম ঘাটতি।', cropsBn: 'ফলগাছ, ডাল ও দানাশস্য',
    group: 'nutrition', bookPage: 106,
  },
  {
    id: 'margin-burn-4', file: 'margin-burn-4.jpg', type: 'margin-burn', sample: 4,
    titleBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া (পটাসিয়াম ঘাটতি / খরা)', captionBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া, পাতার ভেতরের অংশ অক্ষত রাখে, কিনারার চারপাশ বাদামী।', cropsBn: 'ফলগাছ, ডাল ও দানাশস্য',
    group: 'nutrition', bookPage: 106,
  },
  {
    id: 'margin-burn-5', file: 'margin-burn-5.jpg', type: 'margin-burn', sample: 5,
    titleBn: 'অজৈব কারণে পাতার কিনারা পুড়ে যাওয়া (পটাসিয়াম ঘাটতি / খরা)', captionBn: 'পাতার ভেতরের অংশ অক্ষত রেখে ঠিক কিনারার চারপাশ পুড়ে মচমচে বাদামী হওয়া। খরা / পটাশিয়াম ঘাটতি।', cropsBn: 'ফলগাছ, ডাল ও দানাশস্য',
    group: 'nutrition', bookPage: 106,
  },
  {
    id: 'drought-wilt-1', file: 'drought-wilt-1.jpg', type: 'drought-wilt', sample: 1,
    titleBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া', captionBn: 'পর্যাপ্ত পানির অভাবে কচি কাণ্ড ও পাতার কোষের রসস্ফীতি নষ্ট হয়ে নুইয়ে পড়া। শিম ও কচি চারাগাছ।', cropsBn: 'শিম ও কচি চারাগাছ',
    group: 'abiotic', bookPage: 93,
  },
  {
    id: 'drought-wilt-2', file: 'drought-wilt-2.jpg', type: 'drought-wilt', sample: 2,
    titleBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া', captionBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া, কচি কাণ্ড ও পাতার কোষের রসস্ফীতি নষ্ট।', cropsBn: 'শিম ও কচি চারাগাছ',
    group: 'abiotic', bookPage: 93,
  },
  {
    id: 'drought-wilt-3', file: 'drought-wilt-3.jpg', type: 'drought-wilt', sample: 3,
    titleBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া', captionBn: 'পর্যাপ্ত পানির অভাবে কচি কাণ্ড ও পাতার কোষের রসস্ফীতি নষ্ট হয়ে নুইয়ে পড়া।', cropsBn: 'শিম ও কচি চারাগাছ',
    group: 'abiotic', bookPage: 93,
  },
  {
    id: 'drought-wilt-4', file: 'drought-wilt-4.jpg', type: 'drought-wilt', sample: 4,
    titleBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া', captionBn: 'পানির তীব্র অভাব ও চারা গাছের ঢলে পড়া, কচি কাণ্ড ও পাতার কোষের রসস্ফীতি নষ্ট।', cropsBn: 'শিম ও কচি চারাগাছ',
    group: 'abiotic', bookPage: 93,
  },
];

/** Resolves a photo file name to its deployed URL (works on GitHub Pages and Vercel). */
export const photoUrl = (file: string): string => `${import.meta.env.BASE_URL}symptom-photos/${file}`;

const byId = new Map(SYMPTOM_PHOTOS.map((p) => [p.id, p]));
const byType = new Map<string, SymptomPhoto[]>();
const byGroup = new Map<PhotoGroupId, SymptomPhoto[]>();
for (const p of SYMPTOM_PHOTOS) {
  if (!byType.has(p.type)) byType.set(p.type, []);
  byType.get(p.type)!.push(p);
  if (!byGroup.has(p.group)) byGroup.set(p.group, []);
  byGroup.get(p.group)!.push(p);
}

export const photoById = (id: string): SymptomPhoto | undefined => byId.get(id);
export const photosByType = (type: string): SymptomPhoto[] => byType.get(type) ?? [];
export const photosByGroup = (group: PhotoGroupId): SymptomPhoto[] => byGroup.get(group) ?? [];

/** The 8 handbook cause groups that have at least one photo. */
export const photoGroupsPresent = (): PhotoGroupId[] => PHOTO_GROUPS.map((g) => g.id).filter((id) => byGroup.has(id));

/** Random pick helper (re-checks availability). */
export const randomPhotoOfGroup = (group: PhotoGroupId, excludeIds: string[] = []): SymptomPhoto | undefined => {
  const pool = (byGroup.get(group) ?? []).filter((p) => !excludeIds.includes(p.id));
  if (pool.length === 0) return undefined;
  return pool[Math.floor(Math.random() * pool.length)];
};

/** Map a Crop Doctor Wizard cause id to a matching photo group for feedback illustrations. */
export const photoGroupForWizardCause = (
  cause: 'fungal' | 'bacterial' | 'viral' | 'pest' | 'nutrition' | 'water' | 'weather',
): PhotoGroupId => {
  switch (cause) {
    case 'fungal': return 'fungal';
    case 'bacterial': return 'bacterial';
    case 'viral': return 'viral';
    case 'pest': return 'insect';
    case 'nutrition': return 'nutrition';
    // water & weather are both abiotic in the handbook's taxonomy (পানির অভাব / খরা / তাপ)
    case 'water':
    case 'weather': return 'abiotic';
  }
};

/** Short citation line, e.g. "উদ্ভিদ রোগনির্ণয় ফিল্ড গাইড · পৃষ্ঠা ৯৭" (Bengali digits). */
export const photoCitation = (p: SymptomPhoto): string => {
  const bnDigits = (s: string) => s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
  return `উদ্ভিদ রোগনির্ণয় ফিল্ড গাইড · পৃষ্ঠা ${bnDigits(String(p.bookPage))}`;
};

