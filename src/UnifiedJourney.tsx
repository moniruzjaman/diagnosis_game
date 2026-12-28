import { useArcade, type ArcadeGameId } from './arcade/store';
import { HUB_GAMES } from './game-catalog';
import type { JourneyState } from './journey';

type GameTab = 'diagnosis' | 'farmer' | 'anything' | 'snake3d' | 'triangle3d' | 'patch3d' | 'wizard';
type Mission = (typeof HUB_GAMES)[number] & { stageId?: 'scout' | 'doctor' | 'farmer'; arcadeId?: ArcadeGameId; image?: string; visual?: string };

const MISSION_ORDER = [
  'rice-scout', 'rice-doctor', 'crop-doctor-wizard', 'smart-farmer',
  'field-snake-3d', 'disease-triangle-3d', 'broken-parts-3d',
  'field-hunt', 'symptom-match', 'crop-quickfire', 'ipm-sorter',
];

const MISSION_TRACKING: Record<string, { stageId?: Mission['stageId']; arcadeId?: ArcadeGameId }> = {
  'rice-scout': { stageId: 'scout' },
  'rice-doctor': { stageId: 'doctor' },
  'smart-farmer': { stageId: 'farmer' },
  'field-snake-3d': { arcadeId: 'snake3d' },
  'disease-triangle-3d': { arcadeId: 'triangle3d' },
  'broken-parts-3d': { arcadeId: 'patch3d' },
  'field-hunt': { arcadeId: 'hunt' },
  'symptom-match': { arcadeId: 'match' },
  'crop-quickfire': { arcadeId: 'quiz' },
  'ipm-sorter': { arcadeId: 'sort' },
};

const MISSION_ART: Record<string, { image?: string; visual?: string }> = {
  'rice-scout': { image: '/og/og-hub-v9.jpg' },
  'rice-doctor': { image: '/symptom-photos/leaf-spot-1.jpg' },
  'crop-doctor-wizard': { image: '/symptom-photos/dieback-1.jpg' },
  'smart-farmer': { image: '/og/og-hub-v9.jpg' },
  'field-snake-3d': { visual: '🐍🌾' },
  'disease-triangle-3d': { visual: '🔺🌱' },
  'broken-parts-3d': { visual: '🧩🚜' },
  'field-hunt': { image: '/symptom-photos/rust-1.jpg' },
  'symptom-match': { image: '/symptom-photos/powdery-mildew-1.jpg' },
  'crop-quickfire': { image: '/symptom-photos/canker-1.jpg' },
  'ipm-sorter': { image: '/symptom-photos/soft-rot-1.jpg' },
};

const ROUTE_TO_TAB: Record<string, GameTab> = {
  '/games/rice-diagnosis': 'anything',
  '/games/dhaner-daktar': 'diagnosis',
  '/games/crop-doctor-wizard': 'wizard',
  '/games/smart-farmer': 'farmer',
  '/games/field-snake-3d': 'snake3d',
  '/games/disease-triangle': 'triangle3d',
  '/games/broken-parts-3d': 'patch3d',
};

const MISSIONS: Mission[] = MISSION_ORDER.flatMap((id) => {
  const game = HUB_GAMES.find((item) => item.id === id);
  return game ? [{ ...game, ...MISSION_TRACKING[id], ...MISSION_ART[id] }] : [];
});

export default function UnifiedJourney({ journey, language, onLaunch }: {
  journey: JourneyState; language: 'bn' | 'en'; onLaunch: (game: GameTab) => void;
}) {
  const { state } = useArcade();
  const bn = language === 'bn';
  const isDone = (mission: Mission) => mission.stageId
    ? journey.stages[mission.stageId].done
    : mission.arcadeId ? state.playedGames.includes(mission.arcadeId) : false;
  const tracked = MISSIONS.filter((mission) => mission.stageId || mission.arcadeId);
  const completed = tracked.filter(isDone).length;

  const launch = (mission: Mission) => {
    if (mission.launchMode === 'arcade') {
      window.dispatchEvent(new CustomEvent('agriwisdom:launch-game', { detail: { gameId: mission.arcadeId } }));
      return;
    }
    const tab = ROUTE_TO_TAB[mission.route];
    if (tab) onLaunch(tab);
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
                <p className="mt-1 text-xs leading-5 text-white/65">{bn ? mission.summary : mission.summaryEn}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{mission.skills.slice(0, 2).map((skill) => <span key={skill} className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-emerald-100/75">{skill}</span>)}</div>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold text-yellow-200/85">
                  <span>{bn ? mission.duration : mission.duration}</span>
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
