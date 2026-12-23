export type HubGameCategory = 'core' | '3d' | 'quick';
export interface HubGame {
  id: string; title: string; titleEn: string; category: HubGameCategory;
  route: string; summary: string; summaryEn: string; duration: string;
  skills: string[]; launchMode: 'route' | 'arcade';
}
/** Stable registry. Add future games here before wiring their lazy-loaded launcher. */
export const HUB_GAMES: HubGame[] = [
 { id:'rice-scout',title:'ধানের মাঠ গোয়েন্দা',titleEn:'Rice Field Scout',category:'core',route:'/games/rice-diagnosis',summary:'দৃশ্যমান আলামত দেখে ধানের রোগ ও পোকা শনাক্তের অনুশীলন।',summaryEn:'Identify rice diseases and pests from visible field evidence.',duration:'5–8 min',skills:['field scouting','symptom recognition'],launchMode:'route' },
 { id:'rice-doctor',title:'ধানের ডাক্তার সিমুলেশন',titleEn:'Rice Doctor Simulation',category:'core',route:'/games/dhaner-daktar',summary:'পর্যবেক্ষণ, নির্ণয়, পরিমাপ, ঝুঁকি বিশ্লেষণ ও IPM সিদ্ধান্ত।',summaryEn:'Practise observation, diagnosis, assessment, risk analysis and IPM decisions.',duration:'10–15 min',skills:['diagnosis','IPM'],launchMode:'route' },
 { id:'smart-farmer',title:'স্মার্ট কৃষক ৩.০',titleEn:'Smart Farmer 3.0',category:'core',route:'/games/smart-farmer',summary:'মৌসুমভিত্তিক ফসল ও খামার ব্যবস্থাপনার সিদ্ধান্ত নিন।',summaryEn:'Make season-long crop and farm management decisions.',duration:'8–12 min',skills:['farm management','decision making'],launchMode:'route' },
 { id:'field-snake-3d',title:'ফিল্ড স্নেক ৩ডি',titleEn:'Field Snake 3D',category:'3d',route:'/games/field-snake-3d',summary:'ধানক্ষেতে স্বাস্থ্যকর উপাদান সংগ্রহ ও রোগের উৎস এড়িয়ে চলুন।',summaryEn:'Collect healthy inputs and avoid disease sources in a 3D paddy.',duration:'3 min',skills:['field awareness','risk avoidance'],launchMode:'route' },
 { id:'disease-triangle-3d',title:'রোগের ত্রিভুজ ৩ডি',titleEn:'Disease Triangle 3D',category:'3d',route:'/games/disease-triangle',summary:'হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক বুঝুন।',summaryEn:'Explore host, pathogen and environment interactions.',duration:'2 min',skills:['plant pathology','disease prevention'],launchMode:'route' },
 { id:'broken-parts-3d',title:'ভাঙা অংশ মেলান ৩ডি',titleEn:'Broken Parts Match 3D',category:'3d',route:'/games/broken-parts-3d',summary:'কৃষি যন্ত্রের ভাঙা অংশ মিলিয়ে যন্ত্র শনাক্ত করুন।',summaryEn:'Match broken components to identify farm machinery.',duration:'2–3 min',skills:['machinery recognition','spatial reasoning'],launchMode:'route' },
 { id:'field-hunt',title:'মাঠ অনুসন্ধান',titleEn:'Field Hunt',category:'quick',route:'/games',summary:'মাঠের সূত্র ও আলামত খুঁজুন।',summaryEn:'Find clues and evidence in the field.',duration:'2 min',skills:['observation'],launchMode:'arcade' },
 { id:'symptom-match',title:'লক্ষণ-কারণ মিলান',titleEn:'Symptom–Cause Match',category:'quick',route:'/games',summary:'আলামতকে সম্ভাব্য কারণের সঙ্গে মেলান।',summaryEn:'Match symptoms with likely causes.',duration:'2 min',skills:['differential diagnosis'],launchMode:'arcade' },
 { id:'crop-quickfire',title:'ক্রপ কুইকফায়ার',titleEn:'Crop Quickfire',category:'quick',route:'/games',summary:'দ্রুত প্রশ্নে কৃষি জ্ঞান যাচাই করুন।',summaryEn:'Check agricultural knowledge with rapid questions.',duration:'1 min',skills:['recall','decision speed'],launchMode:'arcade' },
 { id:'ipm-sorter',title:'আইপিএম সর্টার',titleEn:'IPM Sorter',category:'quick',route:'/games',summary:'নিরাপদ ও সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত সাজান।',summaryEn:'Sort safe and integrated pest-management actions.',duration:'1–2 min',skills:['IPM','safe management'],launchMode:'arcade' },
];
