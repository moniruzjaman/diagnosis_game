import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Clock3, Flame, Sparkles, Target } from 'lucide-react';
import { useArcade, type ArcadeGameId } from './arcade/store';
import { HUB_GAMES } from './game-catalog';
import type { JourneyState } from './journey';

// Keep mission artwork under the repository subpath on GitHub Pages.
const APP_BASE_PATH = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '').replace(/\/$/, '');
const withAppBase = (path: string) => `${APP_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;

// Keep mission artwork under the repository subpath on GitHub Pages.
const APP_BASE_PATH = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '').replace(/\/$/, '');
const withAppBase = (path: string) => `${APP_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;

type GameTab = 'diagnosis' | 'farmer' | 'anything' | 'snake3d' | 'triangle3d' | 'patch3d' | 'wizard';
type Mission = (typeof HUB_GAMES)[number] & { stageId?: 'scout' | 'doctor' | 'farmer'; arcadeId?: ArcadeGameId; image?: string; altBn?: string; altEn?: string };

type MissionFilter = 'recommended' | 'all' | 'quick';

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

type MissionArt = { image: string; altBn: string; altEn: string };

const MISSION_ART: Record<string, MissionArt> = {
  'rice-scout': { image: '/og/og-rice-scout-v7.jpg', altBn: 'ধানক্ষেতে মাঠ পর্যবেক্ষণের দৃশ্য', altEn: 'Rice field scouting scene' },
  'rice-doctor': { image: '/og/og-dhaner-daktar-v7.jpg', altBn: 'ধানের রোগ নির্ণয়ের গেম কভার', altEn: 'Rice disease diagnosis game cover' },
  'crop-doctor-wizard': { image: '/symptom-photos/chlorosis-1.jpg', altBn: 'ফসলের পাতায় হলদে ভাবের বাস্তব লক্ষণ', altEn: 'Real crop leaf chlorosis symptom' },
  'smart-farmer': { image: '/og/og-smart-farmer-v7.jpg', altBn: 'স্মার্ট কৃষি ব্যবস্থাপনার গেম কভার', altEn: 'Smart farming management game cover' },
  'field-snake-3d': { image: '/og/og-field-snake-3d-v7.jpg', altBn: 'ধানক্ষেতভিত্তিক ফিল্ড স্নেক ৩ডি গেম কভার', altEn: 'Field Snake 3D paddy-field game cover' },
  'disease-triangle-3d': { image: '/og/og-disease-triangle-v7.jpg', altBn: 'হোস্ট, রোগজীবাণু ও পরিবেশের রোগ-ত্রিভুজ', altEn: 'Host, pathogen and environment disease triangle' },
  'broken-parts-3d': { image: '/og/og-broken-parts-3d-v7.jpg', altBn: 'কৃষি যন্ত্রাংশ মেলানোর ৩ডি গেম কভার', altEn: '3D farm machinery parts matching game cover' },
  'field-hunt': { image: '/symptom-photos/leaf-chewing-1.jpg', altBn: 'পোকার খাওয়ার কারণে পাতার ক্ষত', altEn: 'Leaf damage caused by insect feeding' },
  'symptom-match': { image: '/symptom-photos/leaf-spot-1.jpg', altBn: 'পাতায় দাগ রোগের বাস্তব লক্ষণ', altEn: 'Real leaf spot symptom' },
  'crop-quickfire': { image: '/symptom-photos/stunting-1.jpg', altBn: 'ফসলের খর্বাকৃতির বাস্তব লক্ষণ', altEn: 'Real crop stunting symptom' },
  'ipm-sorter': { image: '/symptom-photos/soft-rot-1.jpg', altBn: 'নরম পচা রোগের বাস্তব লক্ষণ', altEn: 'Real soft rot symptom' },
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
  const [filter, setFilter] = useState<MissionFilter>('recommended');
  const bn = language === 'bn';
  const isDone = (mission: Mission) => mission.stageId
    ? journey.stages[mission.stageId].done
    : mission.arcadeId ? state.playedGames.includes(mission.arcadeId) : false;
  const tracked = MISSIONS.filter((mission) => mission.stageId || mission.arcadeId);
  const completed = tracked.filter(isDone).length;
  const nextMission = tracked.find((mission) => !isDone(mission)) ?? tracked[0];
  const quickMissions = tracked.filter((mission) => Number(mission.duration.match(/^\d+(?:\.\d+)?/)?.[0] ?? Infinity) <= 3);
  const visibleMissions = useMemo(() => {
    if (filter === 'quick') return quickMissions;
    if (filter === 'recommended') return nextMission ? [nextMission, ...tracked.filter((mission) => mission.id !== nextMission.id && !isDone(mission)).slice(0, 2)] : tracked.slice(0, 3);
    return tracked;
  }, [filter, nextMission, state.playedGames, journey, quickMissions]);

  const launch = (mission: Mission) => {
    if (mission.launchMode === 'arcade') {
      window.dispatchEvent(new CustomEvent('agriwisdom:launch-game', { detail: { gameId: mission.arcadeId } }));
      return;
    }
    const tab = ROUTE_TO_TAB[mission.route];
    if (tab) onLaunch(tab);
  };

  const filterLabel = (value: MissionFilter) => ({
    recommended: bn ? 'আমার পরের ধাপ' : 'Recommended',
    all: bn ? 'সব মিশন' : 'All missions',
    quick: bn ? 'দ্রুত অনুশীলন' : 'Quick practice',
  }[value]);

  return (
    <section aria-labelledby="unified-journey-title" className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-yellow-400/30 bg-gradient-to-br from-green-800 via-emerald-950 to-green-950 shadow-xl">
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.25fr_.75fr] lg:p-7">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/25 bg-yellow-300/10 px-3 py-1 text-[10px] font-black uppercase tracking-[.16em] text-yellow-200">
              <Sparkles className="h-3.5 w-3.5" /> {bn ? 'একটি ধারাবাহিক শেখার অভিযান' : 'One continuous learning adventure'}
            </div>
            <h2 id="unified-journey-title" className="mt-3 max-w-2xl text-2xl font-black leading-tight text-white sm:text-3xl">{bn ? 'মাঠ থেকে দক্ষ কৃষিবিদ' : 'From Field Scout to Skilled Agronomist'}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">{bn ? 'একবারে একটি মিশন খেলুন। প্রতিটি খেলা আগের শেখাকে পরের সিদ্ধান্তের সঙ্গে জুড়ে দেয়—কিছুই লক করা নেই।' : 'Play one mission at a time. Each game connects the last skill to the next decision—nothing is locked.'}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-black">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-300/25 bg-yellow-300/10 px-3 py-1.5 text-yellow-100"><Target className="h-3.5 w-3.5" /> {completed}/{tracked.length} {bn ? 'সম্পন্ন' : 'played'}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300/25 bg-orange-300/10 px-3 py-1.5 text-orange-100"><Flame className="h-3.5 w-3.5" /> {state.streak} {bn ? 'দিনের ধারাবাহিকতা' : 'day streak'}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4 sm:p-5">
            <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-200">{bn ? 'আজকের সেরা মিশন' : "Today's best next move"}</p>
            <h3 className="mt-2 text-lg font-black text-white">{bn ? nextMission.title : nextMission.titleEn}</h3>
            <p className="mt-1 text-xs leading-5 text-white/65">{bn ? '৩ মিনিট খেলুন, একটি দক্ষতা অনুশীলন করুন, তারপর চাইলে পরের ধাপে যান।' : 'Play for a few minutes, practise one skill, then continue only if you feel ready.'}</p>
            <button type="button" onClick={() => launch(nextMission)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-2.5 text-xs font-black text-green-950 transition hover:bg-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200">
              {bn ? 'মিশন শুরু করুন' : 'Start mission'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="h-2 bg-black/30"><div className="h-full rounded-r-full bg-gradient-to-r from-yellow-300 to-emerald-300 transition-all duration-700" style={{ width: `${(completed / tracked.length) * 100}%` }} /></div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={bn ? 'মিশন ফিল্টার' : 'Mission filters'}>
          {(['recommended', 'all', 'quick'] as MissionFilter[]).map((value) => (
            <button key={value} type="button" role="tab" aria-selected={filter === value} onClick={() => setFilter(value)} className={`rounded-full px-3 py-2 text-xs font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${filter === value ? 'bg-yellow-400 text-green-950' : 'border border-white/10 bg-white/5 text-white/65 hover:bg-white/10 hover:text-white'}`}>
              {filterLabel(value)}
            </button>
          ))}
        </div>
        <p className="text-[11px] font-bold text-white/45">{bn ? `${visibleMissions.length}টি মিশন দেখা যাচ্ছে` : `${visibleMissions.length} missions shown`}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {visibleMissions.map((mission) => {
          const done = isDone(mission);
          const imageAlt = bn ? (mission.altBn ?? mission.title) : (mission.altEn ?? mission.titleEn);
          const isNext = mission.id === nextMission.id;
          return (
            <button key={mission.id} type="button" onClick={() => launch(mission)} className={`group relative min-w-0 overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${isNext ? 'border-yellow-300/70 bg-yellow-300/10' : done ? 'border-emerald-300/45 bg-emerald-950/80' : 'border-white/10 bg-green-900/75 hover:border-yellow-300/50'}`}>
              <div className="relative h-36 overflow-hidden bg-gradient-to-br from-emerald-800 via-green-900 to-lime-950 sm:h-40">
                {mission.image && <img src={withAppBase(mission.image)} alt={imageAlt} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-green-950/85 px-2.5 py-1 text-xs font-black text-yellow-200">{isNext ? (bn ? 'পরের ধাপ' : 'NEXT') : done ? '✓' : '•'}</span>
                <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-black ${done ? 'bg-emerald-300 text-green-950' : 'bg-black/65 text-white'}`}>{done ? (bn ? 'সম্পন্ন' : 'Played') : (bn ? 'মিশন' : 'Mission')}</span>
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-green-950/95 to-transparent" />
              </div>
              <div className="p-3.5">
                <h3 className="text-sm font-black text-white sm:text-base">{bn ? mission.title : mission.titleEn}</h3>
                <p className="mt-1 text-xs leading-5 text-white/65">{bn ? mission.summary : mission.summaryEn}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{mission.skills.slice(0, 2).map((skill) => <span key={skill} className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-emerald-100/75">{skill}</span>)}</div>
                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold text-yellow-200/85">
                  <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {mission.duration}</span>
                  <span className="inline-flex items-center gap-1">{done ? (bn ? 'আবার খেলুন' : 'Replay') : (bn ? 'খেলা শুরু' : 'Play now')} <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[.03] p-3 text-[11px] leading-5 text-white/45"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300/70" /><span>{bn ? 'ছোট সেশনও অগ্রগতি। আজ শুধু একটি মিশন শেষ করলেই যথেষ্ট—আবার এলে আপনার সেরা স্কোর ও ধারাবাহিকতা এখানেই থাকবে।' : 'Small sessions still count. Finish just one mission today; your best scores and streak will be waiting here when you return.'}</span></div>
      <p className="text-center text-[10px] leading-4 text-white/35">{bn ? 'গেমের কভার: এই রিপোজিটরির নিজস্ব গেমভিত্তিক আর্টওয়ার্ক। লক্ষণের ছবি: CABI / Plantwise, ২০১৫, CC BY-NC 4.0।' : 'Game-specific cover artwork is original to this repository. Symptom photos: CABI / Plantwise, 2015, CC BY-NC 4.0.'}</p>
    </section>
  );
}
