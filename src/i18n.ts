export type AppLanguage = 'bn' | 'en';

export const LANGUAGE_KEY = 'krishiai-language-v1';

export interface AppCopy {
  languageButton: string;
  brandName: string;
  brandDescriptor: string;
  profile: string;
  readAloudOn: string;
  readAloudOff: string;
  encyclopedia: string;
  hub: string;
  diagnosis: string;
  farmer: string;
  scout: string;
  homeEyebrow: string;
  homeTitle: string;
  homeTitleNamed: (name: string) => string;
  homeDescription: string;
  startFirst: string;
  nextStep: (short: string) => string;
  completedPath: string;
  progress: string;
  steps: string;
  xpStored: (xp: number) => string;
  learningPath: string;
  learningPathSubtitle: string;
  play: string;
  replay: string;
  nextStage: string;
  anytime: string;
  simpleRule: string;
  fieldNote: string;
  profileTitle: string;
  profileDescription: string;
  storedHere: string;
  profileBadge: string;
  profileName: string;
  profileNamePlaceholder: string;
  profileRole: string;
  profileDivision: string;
  profileExperience: string;
  profileReadAloud: string;
  profileReadAloudDescription: string;
  notNow: string;
  saveAndStart: string;
  roleLabels: Record<'farmer' | 'student' | 'trainer' | 'curious', string>;
  experienceLabels: Record<'new' | 'some' | 'advanced', string>;
  divisions: string[];
}

const BN: AppCopy = {
  languageButton: 'English',
  brandName: 'স্মার্ট কৃষক',
  brandDescriptor: 'কৃষি শিক্ষা প্ল্যাটফর্ম',
  profile: 'প্রোফাইল',
  readAloudOn: 'পড়ে শোনান',
  readAloudOff: 'শুধু পড়ুন',
  encyclopedia: 'এনসাইক্লোপিডিয়া',
  hub: 'গেম হাব',
  diagnosis: 'ধানের ডাক্তার সিমুলেশন',
  farmer: 'স্মার্ট কৃষক ৩.০',
  scout: 'ধানের মাঠ গোয়েন্দা',
  homeEyebrow: 'কৃষি শেখার পথ',
  homeTitle: 'আজকের কৃষি অনুশীলন কোথা থেকে শুরু করবেন?',
  homeTitleNamed: (name) => `${name}, আজ কী অনুশীলন করবেন?`,
  homeDescription: 'একটি পরপর সাজানো পথে মাঠের লক্ষণ দেখা, রোগ বোঝা এবং নিরাপদ ব্যবস্থাপনা সিদ্ধান্ত নেওয়া অনুশীলন করুন। সব ধাপ খোলা আছে—প্রস্তাবিত ধাপটি শুধু আপনাকে সহজে শুরু করতে সাহায্য করে।',
  startFirst: 'প্রথম অনুশীলন শুরু করুন',
  nextStep: (short) => `পরের ধাপ: ${short}`,
  completedPath: 'আপনার শেখার পথ সম্পন্ন হয়েছে',
  progress: 'অগ্রগতি',
  steps: 'ধাপ',
  xpStored: (xp) => `${xp} XP জমা হয়েছে। অগ্রগতি শুধু এই ব্রাউজারেই থাকে; কোনো লগইন বা পেশাগত সনদ তৈরি হয় না।`,
  learningPath: 'আপনার শেখার পথ',
  learningPathSubtitle: 'দেখুন → নির্ণয় করুন → টেকসই ব্যবস্থা নিন',
  play: 'খেলুন',
  replay: 'আবার খেলুন',
  nextStage: 'পরবর্তী ধাপ',
  anytime: 'যখন খুশি খেলুন',
  simpleRule: 'সহজ নিয়ম: আগে দেখি, পরে বুঝি; না মেপে ওষুধ নয়।',
  fieldNote: 'বাস্তব মাঠে স্থানীয় DAE/BRRI পরামর্শ অনুসরণ করুন।',
  profileTitle: 'আপনার শেখার প্রোফাইল',
  profileDescription: 'মাত্র কয়েকটি তথ্য দিলে পরের অনুশীলনটি আপনার জন্য সহজে সাজাতে পারব। লগইন বা যোগাযোগের তথ্য লাগবে না।',
  storedHere: 'এই ডিভাইসেই সংরক্ষিত',
  profileBadge: '৪টি তথ্য + শব্দ পছন্দ',
  profileName: 'আপনাকে কী নামে ডাকব?',
  profileNamePlaceholder: 'যেমন: রহিম',
  profileRole: 'আপনার পরিচয়',
  profileDivision: 'কোন অঞ্চলে শিখছেন?',
  profileExperience: 'কৃষি রোগ-পোকা বিষয়ে আপনার অভিজ্ঞতা',
  profileReadAloud: 'নির্দেশনা নিজে থেকে পড়ে শোনান',
  profileReadAloudDescription: 'আপনার ডিভাইসের বাংলা Text-to-Speech ব্যবহার হবে। ব্রাউজার বা ডিভাইসে সুবিধাটি না থাকলে লেখা স্বাভাবিকভাবেই দেখা যাবে।',
  notNow: 'এখন নয়',
  saveAndStart: 'প্রোফাইল রেখে শুরু করি',
  roleLabels: { farmer: 'কৃষক / কৃষি উদ্যোক্তা', student: 'শিক্ষার্থী', trainer: 'প্রশিক্ষক / পরামর্শদাতা', curious: 'কৃষি সম্পর্কে আগ্রহী' },
  experienceLabels: { new: 'একদম নতুন', some: 'কিছুটা অভিজ্ঞ', advanced: 'অভিজ্ঞ শিক্ষার্থী' },
  divisions: ['ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ'],
};

const EN: AppCopy = {
  languageButton: 'বাংলা',
  brandName: 'Smart Farmer',
  brandDescriptor: 'Agriculture learning platform',
  profile: 'Profile',
  readAloudOn: 'Read aloud',
  readAloudOff: 'Read only',
  encyclopedia: 'Encyclopedia',
  hub: 'Game hub',
  diagnosis: 'Rice Doctor simulation',
  farmer: 'Smart Farmer 3.0',
  scout: 'Rice Field Scout',
  homeEyebrow: 'Agriculture learning path',
  homeTitle: 'Where would you like to practise today?',
  homeTitleNamed: (name) => `${name}, what would you like to practise today?`,
  homeDescription: 'Follow one clear path: observe field symptoms, understand the cause, and practise safer management decisions. Every stage stays open—the recommendation simply makes starting easier.',
  startFirst: 'Start the first practice',
  nextStep: (short) => `Next step: ${short}`,
  completedPath: 'You completed the learning path',
  progress: 'Progress',
  steps: 'stages',
  xpStored: (xp) => `${xp} XP earned. Progress stays in this browser; no login or professional certificate is created.`,
  learningPath: 'Your learning path',
  learningPathSubtitle: 'Observe → Diagnose → Manage sustainably',
  play: 'Play',
  replay: 'Play again',
  nextStage: 'Next stage',
  anytime: 'Play anytime',
  simpleRule: 'Simple rule: observe first, understand next; never treat without measuring.',
  fieldNote: 'For real fields, follow local DAE/BRRI guidance.',
  profileTitle: 'Your learning profile',
  profileDescription: 'Share a few details so the next practice feels easier. No login or contact information is needed.',
  storedHere: 'Stored on this device',
  profileBadge: '4 learning details + audio preference',
  profileName: 'What should we call you?',
  profileNamePlaceholder: 'For example: Rahim',
  profileRole: 'Your role',
  profileDivision: 'Where are you learning?',
  profileExperience: 'Your experience with crop diseases and pests',
  profileReadAloud: 'Read guidance aloud automatically',
  profileReadAloudDescription: 'Uses your device browser Text-to-Speech. If a voice is unavailable, the written guidance remains available.',
  notNow: 'Not now',
  saveAndStart: 'Save profile and start',
  roleLabels: { farmer: 'Farmer / agri-entrepreneur', student: 'Student', trainer: 'Trainer / adviser', curious: 'Agriculture enthusiast' },
  experienceLabels: { new: 'Just getting started', some: 'Some experience', advanced: 'Experienced learner' },
  divisions: ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'],
};

export function loadLanguage(): AppLanguage {
  try {
    return window.localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'bn';
  } catch {
    return 'bn';
  }
}

export function saveLanguage(language: AppLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // The language toggle remains usable even when storage is unavailable.
  }
}

export function getCopy(language: AppLanguage): AppCopy {
  return language === 'en' ? EN : BN;
}
