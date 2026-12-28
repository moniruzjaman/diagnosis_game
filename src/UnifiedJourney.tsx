import { useArcade, type ArcadeGameId } from './arcade/store';
import type { JourneyState } from './journey';

type GameTab = 'diagnosis' | 'farmer' | 'anything' | 'snake3d' | 'triangle3d' | 'patch3d' | 'wizard';
type JourneyCardDef = {
  id: string; title: string; titleEn: string; skill: string; skillEn: string;
  image?: string; visual?: string; route?: GameTab; arcadeId?: ArcadeGameId;
  stageId?: 'scout' | 'doctor' | 'farmer'; duration: string; durationEn: string;
};

const MISSIONS: JourneyCardDef[] = [
  { id:'scout', title:'ধানের মাঠ গোয়েন্দা', titleEn:'Rice Field Scout', skill:'মাঠের আলামত খুঁজুন', skillEn:'Spot field clues', image:'/og/og-hub-v9.jpg', route:'anything', stageId:'scout', duration:'৫–৮ মিনিট', durationEn:'5–8 min' },
  { id:'doctor', title:'ধানের ডাক্তার সিমুলেশন', titleEn:'Rice Doctor Simulation', skill:'প্রমাণ দেখে কারণ নির্ণয় করুন', skillEn:'Diagnose from evidence', image:'/symptom-photos/leaf-spot-1.jpg', route:'diagnosis', stageId:'doctor', duration:'১০–১৫ মিনিট', durationEn:'10–15 min' },
  { id:'wizard', title:'ফসল ডাক্তার উইজার্ড', titleEn:'Crop Doctor Wizard', skill:'বিভিন্ন ফসলের লক্ষণ মিলিয়ে দেখুন', skillEn:'Compare symptoms across crops', image:'/symptom-photos/dieback-1.jpg', route:'wizard', duration:'৫–৮ মিনিট', durationEn:'5–8 min' },
  { id:'farmer', title:'স্মার্ট কৃষক ৩.০', titleEn:'Smart Farmer 3.0', skill:'মৌসুমভিত্তিক সিদ্ধান্ত নিন', skillEn:'Make season-long decisions', image:'/og/og-hub-v9.jpg', route:'farmer', stageId:'farmer', duration:'৮–১২ মিনিট', durationEn:'8–12 min' },
  { id:'snake3d', title:'ফিল্ড স্নেক ৩ডি', titleEn:'Field Snake 3D', skill:'মাঠে ঝুঁকি এড়িয়ে চলুন', skillEn:'Navigate field risks', visual:'🐍🌾', route:'snake3d', arcadeId:'snake3d', duration:'৩ মিনিট', durationEn:'3 min' },
  { id:'triangle3d', title:'রোগের ত্রিভুজ ৩ডি', titleEn:'Disease Triangle 3D', skill:'রোগ সৃষ্টির তিন শর্ত বুঝুন', skillEn:'Explore the disease triangle', visual:'🔺🌱', route:'triangle3d', arcadeId:'triangle3d', duration:'২ মিনিট', durationEn:'2 min' },
  { id:'patch3d', title:'ভাঙা অংশ মেলান ৩ডি', titleEn:'Broken Parts Match 3D', skill:'কৃষি যন্ত্রাংশ শনাক্ত করুন', skillEn:'Identify machinery parts', visual:'🧩🚜', route:'patch3d', arcadeId:'patch3d', duration:'২–৩ মিনিট', durationEn:'2–3 min' },
  { id:'hunt', title:'মাঠ অনুসন্ধান', titleEn:'Field Hunt', skill:'চোখে দেখে সূত্র খুঁজুন', skillEn:'Find visual clues', image:'/symptom-photos/rust-1.jpg', arcadeId:'hunt', duration:'২ মিনিট', durationEn:'2 min' },
  { id:'match', title:'লক্ষণ-কারণ মিলান', titleEn:'Symptom–Cause Match', skill:'ছবি দেখে লক্ষণ ও কারণ মেলান', skillEn:'Match symptoms to causes', image:'/symptom-photos/powdery-mildew-1.jpg', arcadeId:'match', duration:'২ মিনিট', durationEn:'2 min' },
  { id:'quiz', title:'ক্রপ কুইকফায়ার', titleEn:'Crop Quickfire', skill:'দ্রুত জ্ঞান যাচাই করুন', skillEn:'Test your knowledge', image:'/symptom-photos/canker-1.jpg', arcadeId:'quiz', duration:'১ মিনিট', durationEn:'1 min' },
  { id:'sort', title:'আইপিএম সর্টার', titleEn:'IPM Sorter', skill:'সমন্বিত বালাই ব্যবস্থাপনা বাছুন', skillEn:'Choose integrated pest management', image:'/symptom-photos/soft-rot-1.jpg', arcadeId:'sort', duration:'১–২ মিনিট', durationEn:'1–2 min' },
];

export default function UnifiedJourney({ journey, language, onLaunch }: {
  journey: JourneyState; language: 'bn' | 'en'; onLaunch: (game: GameTab) => void;
}) {
  const { state } = useArcade();
  const bn = language === 'bn';
  const isDone = (mission: JourneyCardDef) => mission.stageId
    ? journey.stages[mission.stageId].done
    : mission.arcadeId ? state.playedGames.includes(mission.arcadeId) : false;
  const tracked = MISSIONS.filter((mission) => mission.stageId || mission.arcadeId);
  const completed = tracked.filter(isDone).length;

  const launch = (mission: JourneyCardDef) => {
    if (mission.arcadeId && !mission.route) {
      window.dispatchEvent(new CustomEvent('agriwisdom:launch-game', { detail: { gameId: mission.arcadeId } }));
      return;
    }
    if (mission.route) onLaunch(mission.route);
  };

  return (
    <section aria-labelledby="unified-journey-title" className="space-y-4">
      <div className="rounded-3xl border border-yellow-400/25 bg-gradient-to-r from-green-900 via-emerald-950 to-green-900 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[.16em] text-yellow-300">{bn ? 'একটি ধারাবাহিক শেখার অভিযান' : 'One continuous learning adventure'}</p>
            <h2 id="unified-journey-title" className="mt-1 text-xl font-black text-white sm:text-2xl">{bn ? 'মাঠ থেকে দক্ষ কৃষিবিদ' : 'From Field Scout to Skilled Agronomist'}</h2>
            <p className="mt-1 text-xs text-white/65">{bn ? 'সব ১১টি গেম একই পথে সাজানো। যেকোনো মিশন বেছে খেলুন; কোনো গেম লক করা নেই।' : 'All 11 games follow one path. Play in sequence or choose any mission; nothing is locked.'}</p>
          </div>
          <div className="min-w-28 rounded-2xl border border-yellow-300/20 bg-black/20 px-4 py-3 text-right">
            <p className="text-2xl font-black text-yellow-300">{completed}/{tracked.length}</p>
            <p className="text-[10px] font-bold text-white/60">{bn ? 'ট্র্যাক করা গেম' : 'tracked games played'}</p>
          </div>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/30"><div className="h-full rounded-full bg-gradient-to-r from-yellow-300 to-emerald-300 transition-all" style={{ width: `${(completed / tracked.length) * 100}%` }} /></div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {MISSIONS.map((mission, index) => {
          const done = isDone(mission);
          const imageAlt = bn ? mission.title : mission.titleEn;
          return (
            <button key={mission.id} type="button" onClick={() => launch(mission)}
              className={`group relative min-w-0 overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${done ? 'border-emerald-300/45 bg-emerald-950/80' : 'border-white/10 bg-green-900/75 hover:border-yellow-300/50'}`}>
              <div className="relative h-36 overflow-hidden bg-gradient-to-br from-emerald-800 via-green-900 to-lime-950 sm:h-40">
                {mission.image ? <img src={mission.image} alt={imageAlt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> :
                  <div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-600/50 via-green-900 to-green-950"><span className="text-6xl drop-shadow-lg" aria-hidden="true">{mission.visual}</span></div>}
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-green-950/85 px-2.5 py-1 text-xs font-black text-yellow-200">{String(index + 1).padStart(2, '0')}</span>
                <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-black ${done ? 'bg-emerald-300 text-green-950' : 'bg-black/65 text-white'}`}>{done ? (bn ? 'সম্পন্ন' : 'Played') : (bn ? 'মিশন' : 'Mission')}</span>
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-green-950/95 to-transparent" />
              </div>
              <div className="p-3.5">
                <h3 className="text-sm font-black text-white sm:text-base">{bn ? mission.title : mission.titleEn}</h3>
                <p className="mt-1 text-xs leading-5 text-white/65">{bn ? mission.skill : mission.skillEn}</p>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold text-yellow-200/85">
                  <span>{bn ? mission.duration : mission.durationEn}</span>
                  <span className="inline-flex items-center gap-1">{done ? (bn ? 'আবার খেলুন' : 'Replay') : (bn ? 'খেলা শুরু' : 'Play now')} <span aria-hidden="true">→</span></span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <p className="text-center text-[10px] leading-4 text-white/40">{bn ? 'লক্ষণ-সংক্রান্ত ছবির উৎস: CABI / Plantwise, ২০১৫, CC BY-NC 4.0। ছবি যেখানে প্রযোজ্য সেখানে ব্যবহার করা হয়েছে; ৩ডি মিশনে নিজস্ব গেম-ভিজ্যুয়াল ব্যবহৃত।' : 'Symptom-photo source: CABI / Plantwise, 2015, CC BY-NC 4.0. Photos are used where relevant; 3D missions use in-game visuals.'}</p>
    </section>
  );
}
