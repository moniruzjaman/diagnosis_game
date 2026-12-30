export type HubGameCategory = 'core' | '3d' | 'quick';
export type JourneyStageId = 'scout' | 'wizard' | 'doctor' | 'farmer';
export type HubArcadeId = 'quiz' | 'match' | 'hunt' | 'sort' | 'snake3d' | 'triangle3d' | 'patch3d';
export type GameLaunchTab = 'diagnosis' | 'farmer' | 'anything' | 'snake3d' | 'triangle3d' | 'patch3d' | 'wizard';

export interface HubGame {
  id: string;
  title: string;
  titleEn: string;
  category: HubGameCategory;
  route: string;
  summary: string;
  summaryEn: string;
  duration: string;
  skills: string[];
  launchMode: 'route' | 'arcade';
  /** Core learning stage completion is separate from arcade engagement. */
  stageId?: JourneyStageId;
  /** Existing arcade store ID; records a play, not a completed learning stage. */
  arcadeId?: HubArcadeId;
  /** Internal App tab for route-launched games. */
  tab?: GameLaunchTab;
}

/** Single registry for every hub game, its route, launch target and progress tracker. */
export const HUB_GAMES: HubGame[] = [
  { id:'rice-scout', title:'ধানের মাঠ গোয়েন্দা', titleEn:'Rice Field Scout', category:'core', route:'/games/rice-diagnosis', summary:'দৃশ্যমান আলামত দেখে ধানের রোগ ও পোকা শনাক্তের অনুশীলন।', summaryEn:'Identify rice diseases and pests from visible field evidence.', duration:'5–8 min', skills:['field scouting','symptom recognition'], launchMode:'route', stageId:'scout', tab:'anything' },
  { id:'crop-doctor-wizard', title:'ফসল ডাক্তার উইজার্ড', titleEn:'Crop Doctor Wizard', category:'core', route:'/games/crop-doctor-wizard', summary:'১২ ফসলের মাঠ-নোট পড়ে লক্ষণ, অংশ, বিস্তার ও কারণ আন্দাজ — CABI ফিল্ড গাইডভিত্তিক পার্থক্যমূলক নির্ণয়।', summaryEn:'Read field notes across 12 crops and practise symptom, part, distribution and cause differential steps from the CABI field guide.', duration:'5–8 min', skills:['differential diagnosis','field evidence'], launchMode:'route', stageId:'wizard', tab:'wizard' },
  { id:'rice-doctor', title:'ধানের ডাক্তার সিমুলেশন', titleEn:'Rice Doctor Simulation', category:'core', route:'/games/dhaner-daktar', summary:'পর্যবেক্ষণ, নির্ণয়, পরিমাপ, ঝুঁকি বিশ্লেষণ ও IPM সিদ্ধান্ত।', summaryEn:'Practise observation, diagnosis, assessment, risk analysis and IPM decisions.', duration:'10–15 min', skills:['diagnosis','IPM'], launchMode:'route', stageId:'doctor', tab:'diagnosis' },
  { id:'smart-farmer', title:'স্মার্ট কৃষক ৩.০', titleEn:'Smart Farmer 3.0', category:'core', route:'/games/smart-farmer', summary:'মৌসুমভিত্তিক ফসল ও খামার ব্যবস্থাপনার সিদ্ধান্ত নিন।', summaryEn:'Make season-long crop and farm management decisions.', duration:'8–12 min', skills:['farm management','decision making'], launchMode:'route', stageId:'farmer', tab:'farmer' },
  { id:'field-snake-3d', title:'ফিল্ড স্নেক ৩ডি', titleEn:'Field Snake 3D', category:'3d', route:'/games/field-snake-3d', summary:'ধানক্ষেতে স্বাস্থ্যকর উপাদান সংগ্রহ ও রোগের উৎস এড়িয়ে চলুন।', summaryEn:'Collect healthy inputs and avoid disease sources in a 3D paddy.', duration:'3 min', skills:['field awareness','risk avoidance'], launchMode:'route', arcadeId:'snake3d', tab:'snake3d' },
  { id:'disease-triangle-3d', title:'রোগের ত্রিভুজ ৩ডি', titleEn:'Disease Triangle 3D', category:'3d', route:'/games/disease-triangle', summary:'হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক বুঝুন।', summaryEn:'Explore host, pathogen and environment interactions.', duration:'2 min', skills:['plant pathology','disease prevention'], launchMode:'route', arcadeId:'triangle3d', tab:'triangle3d' },
  { id:'broken-parts-3d', title:'ভাঙা অংশ মেলান ৩ডি', titleEn:'Broken Parts Match 3D', category:'3d', route:'/games/broken-parts-3d', summary:'কৃষি যন্ত্রের ভাঙা অংশ মিলিয়ে যন্ত্র শনাক্ত করুন।', summaryEn:'Match broken components to identify farm machinery.', duration:'2–3 min', skills:['machinery recognition','spatial reasoning'], launchMode:'route', arcadeId:'patch3d', tab:'patch3d' },
  { id:'field-hunt', title:'মাঠ অনুসন্ধান', titleEn:'Field Hunt', category:'quick', route:'/games/field-hunt', summary:'মাঠের সূত্র ও আলামত খুঁজুন।', summaryEn:'Find clues and evidence in the field.', duration:'2 min', skills:['observation'], launchMode:'arcade', arcadeId:'hunt' },
  { id:'symptom-match', title:'লক্ষণ-কারণ মিলান', titleEn:'Symptom–Cause Match', category:'quick', route:'/games/symptom-match', summary:'আলামতকে সম্ভাব্য কারণের সঙ্গে মেলান।', summaryEn:'Match symptoms with likely causes.', duration:'2 min', skills:['differential diagnosis'], launchMode:'arcade', arcadeId:'match' },
  { id:'crop-quickfire', title:'ক্রপ কুইকফায়ার', titleEn:'Crop Quickfire', category:'quick', route:'/games/crop-quickfire', summary:'দ্রুত প্রশ্নে কৃষি জ্ঞান যাচাই করুন।', summaryEn:'Check agricultural knowledge with rapid questions.', duration:'1 min', skills:['recall','decision speed'], launchMode:'arcade', arcadeId:'quiz' },
  { id:'ipm-sorter', title:'আইপিএম সর্টার', titleEn:'IPM Sorter', category:'quick', route:'/games/ipm-sorter', summary:'নিরাপদ ও সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত সাজান।', summaryEn:'Sort safe and integrated pest-management actions.', duration:'1–2 min', skills:['IPM','safe management'], launchMode:'arcade', arcadeId:'sort' },
];

/** Registry lookups used by the journey UI, launch bridge and validation scripts. */
export const HUB_GAME_BY_ID = Object.fromEntries(HUB_GAMES.map((game) => [game.id, game])) as Record<string, HubGame>;
export const HUB_GAMES_BY_STAGE = Object.fromEntries(
  HUB_GAMES.filter((game) => game.stageId).map((game) => [game.stageId!, game]),
) as Record<JourneyStageId, HubGame>;
