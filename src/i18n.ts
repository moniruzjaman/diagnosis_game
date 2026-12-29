export type AppLanguage = 'bn' | 'en';

import type { JourneyGameId } from './journey';

export const LANGUAGE_KEY = 'krishiai-language-v1';

export interface AppCopy {
  stageCopy: Record<JourneyGameId, { step: string; skill: string; short: string; title: string; detail: string }>;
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
  snake3d: string;
  triangle3d: string;
  patch3d: string;
  homeEyebrow: string;
  homeTitle: string;
  homeTitleNamed: (name: string) => string;
  homeDescription: string;
  startFirst: string;
  nextStep: (short: string) => string;
  completedPath: string;
  progress: string;
  steps: string;
  progressCount: (done: number, total: number) => string;
  completedStage: (score: number) => string;
  recommendation: (title: string, skill: string) => string;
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
  stageCopy: {
    scout: { step: '১', skill: 'দেখা ও চেনা', short: 'গোয়েন্দা', title: 'ধানের মাঠ গোয়েন্দা', detail: 'মাঠের দৃশ্যমান আলামত দেখে রোগ ও পোকার সমস্যা শনাক্ত করার অনুশীলন।' },
    wizard: { step: '২', skill: 'পার্থক্যমূলক নির্ণয়', short: 'ফসল ডাক্তার', title: 'ফসল ডাক্তার উইজার্ড', detail: '১২ ফসলের মাঠ-নোটে লক্ষণ, আক্রান্ত অংশ, বিস্তার ও সম্ভাব্য কারণ মিলিয়ে নির্ণয় অনুশীলন।' },
    doctor: { step: '৩', skill: 'ধানের রোগ নির্ণয়', short: 'ধানের ডাক্তার', title: 'ধানের ডাক্তার সিমুলেশন', detail: 'CABI ৫-ধাপ প্রোটোকলে পূর্ণ রোগ নির্ণয় — দেখা, বোঝা, মাপা, বিশ্লেষণ ও ব্যবস্থা।' },
    farmer: { step: '৪', skill: 'ব্যবস্থাপনা', short: 'ব্যবস্থাপনা', title: 'স্মার্ট কৃষক ৩.০', detail: 'পুরো মৌসুমের কৃষি ব্যবস্থাপনা, বাজেট ও সিদ্ধান্তের ফলাফল অনুশীলন।' },
  },
  languageButton: 'English',
  brandName: 'Agri Wisdom',
  brandDescriptor: 'কৃষি শিক্ষা গেম হাব',
  profile: 'প্রোফাইল',
  readAloudOn: 'পড়ে শোনান',
  readAloudOff: 'শুধু পড়ুন',
  encyclopedia: 'এনসাইক্লোপিডিয়া',
  hub: 'গেম হাব',
  diagnosis: 'ধানের ডাক্তার সিমুলেশন',
  farmer: 'স্মার্ট কৃষক ৩.০',
  scout: 'ধানের মাঠ গোয়েন্দা',
  snake3d: 'ফিল্ড স্নেক ৩ডি',
  triangle3d: 'রোগের ত্রিভুজ ৩ডি',
  patch3d: 'ভাঙা অংশ মেলান ৩ডি',
  homeEyebrow: 'কৃষি শেখার পথ',
  homeTitle: 'আজকের কৃষি অনুশীলন কোথা থেকে শুরু করবেন?',
  homeTitleNamed: (name) => `${name}, আজ কী অনুশীলন করবেন?`,
  homeDescription: 'একটি পরপর সাজানো পথে মাঠের লক্ষণ দেখা, রোগ বোঝা এবং নিরাপদ ব্যবস্থাপনা সিদ্ধান্ত নেওয়া অনুশীলন করুন। সব ধাপ খোলা আছে—প্রস্তাবিত ধাপটি শুধু আপনাকে সহজে শুরু করতে সাহায্য করে।',
  startFirst: 'প্রথম অনুশীলন শুরু করুন',
  nextStep: (short) => `পরের ধাপ: ${short}`,
  completedPath: 'আপনার শেখার পথ সম্পন্ন হয়েছে',
  progress: 'অগ্রগতি',
  steps: 'ধাপ',
  progressCount: (done, total) => `${done}/${total} ধাপ`,
  completedStage: (score) => `✓ সম্পন্ন • ${score} XP`,
  recommendation: (title, skill) => `পরামর্শ: পরের ধাপ — ${title} (${skill})। প্রতিটি ধাপ সম্পন্ন হলে অগ্রগতি এই পেজেই সংরক্ষিত থাকবে।`,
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
  profileDescription: 'আপনার শেখার পথটা একটু নিজের মতো করে সাজাই। কয়েকটি তথ্য দিন—লগইন নয়, শুধু ভালো শেখার জন্য।',
  storedHere: 'এই ডিভাইসেই সংরক্ষিত',
  profileBadge: '৪টি তথ্য + শব্দ পছন্দ',
  profileName: 'আপনাকে কী নামে ডাকব?',
  profileNamePlaceholder: 'যেমন: রহিম',
  profileRole: 'আপনার শেখার ভূমিকা কী?',
  profileDivision: 'কোন অঞ্চলে শিখছেন?',
  profileExperience: 'কৃষি রোগ-পোকা বিষয়ে আপনার অভিজ্ঞতা কতটা?',
  profileReadAloud: 'নির্দেশনা নিজে থেকে পড়ে শোনান',
  profileReadAloudDescription: 'চোখ মাঠে রাখুন, নির্দেশনা কানে শুনুন। আপনার ডিভাইসের বাংলা বা ইংরেজি Text-to-Speech ব্যবহার হবে।',
  notNow: 'এখন নয়',
  saveAndStart: 'প্রোফাইল রেখে শুরু করি',
  roleLabels: { farmer: 'কৃষক / কৃষি উদ্যোক্তা', student: 'শিক্ষার্থী', trainer: 'প্রশিক্ষক / পরামর্শদাতা', curious: 'কৃষি সম্পর্কে আগ্রহী' },
  experienceLabels: { new: 'একদম নতুন', some: 'কিছুটা অভিজ্ঞ', advanced: 'অভিজ্ঞ শিক্ষার্থী' },
  divisions: ['ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ'],
};

const EN: AppCopy = {
  stageCopy: {
    scout: { step: '1', skill: 'Observe & identify', short: 'Scout', title: 'Rice Field Scout', detail: 'Practise identifying crop disease and pest problems from visible field evidence.' },
    wizard: { step: '2', skill: 'Differential diagnosis', short: 'Crop Doctor', title: 'Crop Doctor Wizard', detail: 'Use field notes across 12 crops to compare symptoms, affected parts, distribution and likely causes.' },
    doctor: { step: '3', skill: 'Rice diagnosis', short: 'Rice Doctor', title: 'Rice Doctor Simulation', detail: 'Work through the CABI 5-step rice diagnosis protocol: observe, understand, measure, analyse, and act.' },
    farmer: { step: '4', skill: 'Manage', short: 'Management', title: 'Smart Farmer 3.0', detail: 'Practise season-long crop management, budgeting, and the consequences of each decision.' },
  },
  languageButton: 'বাংলা',
  brandName: 'Agri Wisdom',
  brandDescriptor: 'Agriculture learning game hub',
  profile: 'Profile',
  readAloudOn: 'Read aloud',
  readAloudOff: 'Read only',
  encyclopedia: 'Encyclopedia',
  hub: 'Game hub',
  diagnosis: 'Rice Doctor simulation',
  farmer: 'Smart Farmer 3.0',
  scout: 'Rice Field Scout',
  snake3d: 'Field Snake 3D',
  triangle3d: 'Disease Triangle 3D',
  patch3d: 'Broken Parts 3D',
  homeEyebrow: 'Agriculture learning path',
  homeTitle: 'Where would you like to practise today?',
  homeTitleNamed: (name) => `${name}, what would you like to practise today?`,
  homeDescription: 'Follow one clear path: observe field symptoms, understand the cause, and practise safer management decisions. Every stage stays open—the recommendation simply makes starting easier.',
  startFirst: 'Start the first practice',
  nextStep: (short) => `Next step: ${short}`,
  completedPath: 'You completed the learning path',
  progress: 'Progress',
  steps: 'stages',
  progressCount: (done, total) => `${done}/${total} stages`,
  completedStage: (score) => `✓ Complete • ${score} XP`,
  recommendation: (title, skill) => `Recommendation: next up — ${title} (${skill}). Your progress is saved on this page after each completed stage.`,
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
  profileDescription: 'Let’s shape your learning path around you. Share a few details—not for login, just for better practice.',
  storedHere: 'Stored on this device',
  profileBadge: '4 learning details + audio preference',
  profileName: 'What should we call you?',
  profileNamePlaceholder: 'For example: Rahim',
  profileRole: 'What brings you here?',
  profileDivision: 'Where are you learning?',
  profileExperience: 'How much experience do you have with crop diseases and pests?',
  profileReadAloud: 'Read guidance aloud automatically',
  profileReadAloudDescription: 'Keep your eyes on the field and listen to the guidance. Uses your device’s Bangla or English Text-to-Speech voice.',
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
