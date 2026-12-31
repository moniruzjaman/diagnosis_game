import React, { useState, useEffect, 
  useCallback, useRef, lazy, Suspense } from 'react';
import { AnimatePresence, type Variants } from 'motion/react';
import * as motion from 'motion/react-m';
import { 
  Eye, Brain, Ruler, CloudSun, CheckCircle, 
  Map, Search, ThermometerSun, Wind, Droplets, 
  AlertTriangle, ShieldCheck, Leaf, Bug, Sprout, 
  ArrowLeft, ChevronRight, RotateCcw, Activity, FlaskConical, Target,
  Volume2, VolumeX, Music, Music2, Trophy, Star, Award, Medal, Zap, Lightbulb, Flame,
  Cloud, Microscope, Thermometer, Sun, Hand, BookOpen, X, Gamepad2, Wheat,
  MessageSquare, ThumbsUp, Send, Sparkles, Heart, Share2,
  GraduationCap, ArrowRight, UserRound, Languages, Worm, Triangle, Puzzle, Box, Stethoscope, Menu, Download, ArrowUpRight, Settings2
} from 'lucide-react';
import { HUB_GAMES } from './game-catalog';
import { getAIHint } from './ai-service';
import { playSound } from './sound';
import { FieldWorld } from './field-world';
import FieldScenery from './field-scenery';
import {
  type JourneyGameId, type JourneyStageDef, type JourneyState,
  JOURNEY_STAGES, JOURNEY_STAGE_MAP,
  loadJourney, recordStage, completedCount, totalXP, nextStage, isRiceDoctor, journeyLevel, resetJourney,
} from './journey';
import {
  type UserProfile, type LearnerRole, type ExperienceLevel,
  DEFAULT_PROFILE, loadProfile, saveProfile,
} from './profile';
import { speakDevice, stopDeviceSpeech } from './speech';
import { WebMcpBridge } from './webmcp';
import { type AppCopy, type AppLanguage, getCopy, loadLanguage, saveLanguage } from './i18n';
import Arcade from './arcade/Arcade';
import UnifiedJourney from './UnifiedJourney';
import CommunityReviews from './CommunityReviews';
import { submitCommunityReview } from './game-reviews';
import { useArcade, resetArcadeProgress, type ArcadeGameId } from './arcade/store';
import { GameErrorBoundary } from './game-error-boundary';
import { initializeGameSync, queueAchievement, queueJourneyProgress, queueGameRating } from './game-sync';

// 3D mini-games are heavy three.js chunks — load them only when visited.
const FieldSnake3D = lazy(() => import('./games3d/FieldSnake3D'));
const DiseaseTriangle3D = lazy(() => import('./games3d/DiseaseTriangle3D'));
const BrokenParts3D = lazy(() => import('./games3d/BrokenParts3D'));
const WizardGame = lazy(() => import('./games/WizardGame'));

// --- Game Tab Type ---
type GameTab = 'hub' | 'diagnosis' | 'farmer' | 'anything' | 'snake3d' | 'triangle3d' | 'patch3d' | 'wizard';
type ShareableResultGame = ArcadeGameId | 'crop-doctor-wizard';
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };
const SHAREABLE_RESULT_INFO: Record<ShareableResultGame, { slug: string; title: [string, string] }> = {
  hunt: { slug: 'field-hunt', title: ['মাঠ অনুসন্ধান', 'Field Hunt'] },
  match: { slug: 'symptom-match', title: ['লক্ষণ-কারণ মিলান', 'Symptom–Cause Match'] },
  quiz: { slug: 'crop-quickfire', title: ['ক্রপ কুইকফায়ার', 'Crop Quickfire'] },
  sort: { slug: 'ipm-sorter', title: ['আইপিএম সর্টার', 'IPM Sorter'] },
  snake3d: { slug: 'field-snake-3d', title: ['ফিল্ড স্নেক ৩ডি', 'Field Snake 3D'] },
  triangle3d: { slug: 'disease-triangle', title: ['রোগের ত্রিভুজ ৩ডি', 'Disease Triangle 3D'] },
  patch3d: { slug: 'broken-parts-3d', title: ['ভাঙা অংশ মেলান ৩ডি', 'Broken Parts Match 3D'] },
  'crop-doctor-wizard': { slug: 'crop-doctor-wizard', title: ['ফসল ডাক্তার উইজার্ড', 'Crop Doctor Wizard'] },
};
const QUICK_GAME_PATHS = new Set(['/games/field-hunt', '/games/symptom-match', '/games/crop-quickfire', '/games/ipm-sorter']);

const GAME_ROUTES: Record<Exclude<GameTab, 'hub'>, string> = {
  diagnosis: '/games/dhaner-daktar',
  farmer: '/games/smart-farmer',
  anything: '/games/rice-diagnosis',
      snake3d: '/games/field-snake-3d',
      triangle3d: '/games/disease-triangle',
      patch3d: '/games/broken-parts-3d',
  wizard: '/games/crop-doctor-wizard'
};

const APP_BASE_PATH = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '').replace(/\/$/, '');
const LEARNING_SETTINGS_KEY = 'agriwisdom-learning-settings-v1';
type LearningSettings = { soundEnabled: boolean; reducedMotion: boolean; readAloudEnabled: boolean };
const loadLearningSettings = (): LearningSettings => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(LEARNING_SETTINGS_KEY) ?? '{}') as Partial<LearningSettings>;
    return { soundEnabled: saved.soundEnabled !== false, reducedMotion: saved.reducedMotion === true, readAloudEnabled: saved.readAloudEnabled !== false };
  } catch { return { soundEnabled: true, reducedMotion: false, readAloudEnabled: true }; }
};
const saveLearningSettings = (settings: LearningSettings) => {
  try { window.localStorage.setItem(LEARNING_SETTINGS_KEY, JSON.stringify(settings)); } catch { /* local preference only */ }
};

function withAppBase(path: string): string {
  return `${APP_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
}

function getAppRelativePath(pathname: string): string {
  if (APP_BASE_PATH && pathname.startsWith(`${APP_BASE_PATH}/`)) {
    return pathname.slice(APP_BASE_PATH.length);
  }
  if (pathname === APP_BASE_PATH) return '/';
  return pathname;
}

function getGameFromPath(pathname: string): GameTab {
  pathname = getAppRelativePath(pathname);
  if (pathname === '/games' || pathname === '/games/' || QUICK_GAME_PATHS.has(pathname)) return 'hub';
  if (pathname.startsWith(GAME_ROUTES.farmer)) return 'farmer';
  if (pathname.startsWith(GAME_ROUTES.anything)) return 'anything';
  if (pathname.startsWith(GAME_ROUTES.snake3d)) return 'snake3d';
  if (pathname.startsWith(GAME_ROUTES.triangle3d)) return 'triangle3d';
  if (pathname.startsWith(GAME_ROUTES.patch3d)) return 'patch3d';
  if (pathname.startsWith(GAME_ROUTES.wizard)) return 'wizard';
  if (pathname.startsWith(GAME_ROUTES.diagnosis)) return 'diagnosis';
  if (pathname === '/') return 'hub';
  return 'diagnosis';
}

// Per-game share copy: the header share button always shares the game the
// player is currently in, so every shared deep link gets its own social
// preview (per-route OG tags built by scripts/build-route-meta.mjs).
const GAME_SHARE_INFO: Record<GameTab, { title: [string, string]; text: [string, string]; path: string }> = {
  hub: {
    title: ['Agri Wisdom গেম হাব', 'Agri Wisdom Game Hub'],
    text: ['ধানের রোগ-পোকা চিনুন, মাঠ পর্যবেক্ষণ ও সঠিক কৃষি সিদ্ধান্ত অনুশীলন করুন।', 'Learn to spot rice problems, scout the field and practise sound agronomic decisions.'],
    path: '/games',
  },
  diagnosis: {
    title: ['ধানের ডাক্তার সিমুলেশন | Agri Wisdom', 'Rice Doctor Simulation | Agri Wisdom'],
    text: ['CABI ৫-ধাপ প্রোটোকলে ধানের রোগ নির্ণয়ের পূর্ণ যাত্রা — মাঠ পর্যবেক্ষণ থেকে IPM সিদ্ধান্ত পর্যন্ত।', 'Practise the full CABI 5-step rice diagnosis journey — from field scouting to an IPM decision.'],
    path: GAME_ROUTES.diagnosis,
  },
  farmer: {
    title: ['স্মার্ট কৃষক ৩.০ | Agri Wisdom', 'Smart Farmer 3.0 | Agri Wisdom'],
    text: ['কৃষি ব্যবস্থাপনার বাস্তব পরিস্থিতিতে সিদ্ধান্ত নিন এবং ফলাফল দেখুন — ফসল, বালাই ও ঝুঁকি ব্যবস্থাপনা।', 'Make real-world management decisions and see the outcomes — crop, pest and risk management.'],
    path: GAME_ROUTES.farmer,
  },
  anything: {
    title: ['ধানের মাঠ গোয়েন্দা | Agri Wisdom', 'Rice Field Scout | Agri Wisdom'],
    text: ['ধানের রোগ ও পোকার দৃশ্যমান আলামত দেখুন, পড়ুন ও শুনুন — পর্যবেক্ষণভিত্তিক সিদ্ধান্তের অনুশীলন।', 'See, read and hear the visible signs of rice disease and pests — practise observation-based decisions.'],
    path: GAME_ROUTES.anything,
  },
  snake3d: {
    title: ['ফিল্ড স্নেক ৩ডি | Agri Wisdom', 'Field Snake 3D | Agri Wisdom'],
    text: ['ধানক্ষেতের গ্রিডে ৩ডি সাপ চালিয়ে সুষম দানা ও সেচ সংগ্রহ করুন, রোগাক্ত পাতা এড়িয়ে চলুন।', 'Steer a 3D snake through the paddy grid: collect balanced grain and irrigation drops, dodge diseased leaves.'],
    path: GAME_ROUTES.snake3d,
  },
  triangle3d: {
    title: ['রোগের ত্রিভুজ ৩ডি | Agri Wisdom', 'Disease Triangle 3D | Agri Wisdom'],
    text: ['হোস্ট, প্যাথোজেন ও পরিবেশের ৩ডি ত্রিভুজ ঘুরিয়ে দেখুন — কোন দিক ভাঙলে রোগ থামে।', 'Spin the 3D host–pathogen–environment triangle and learn which side to break so the disease stops.'],
    path: GAME_ROUTES.triangle3d,
  },
  patch3d: {
    title: ['ভাঙা অংশ মেলান ৩ডি | Agri Wisdom', 'Broken Parts Match 3D | Agri Wisdom'],
    text: ['ভাসমান ভাঙা যন্ত্রাংশ মিলিয়ে ছায়া যন্ত্রে জোড়া লাগান — কৃষি যন্ত্রপাতি চেনার অনুশীলন।', 'Match floating broken parts onto ghost farm tools — learn to recognise agricultural machinery.'],
    path: GAME_ROUTES.patch3d,
  },
  wizard: {
    title: ['ফসল ডাক্তার উইজার্ড | Agri Wisdom', 'Crop Doctor Wizard | Agri Wisdom'],
    text: ['মাঠ-নোট পড়ে লক্ষণ, অংশ ও বিস্তার মিলিয়ে সম্ভাব্য কারণ বাছুন — CABI ফিল্ড গাইডের ধাপে ধাপে রোগনির্ণয়ের অনুশীলন।', 'Read field notes, weigh symptom, part and distribution evidence, then pick the likely cause — stepwise CABI field-guide diagnosis practice.'],
    path: GAME_ROUTES.wizard,
  },
};

function getGameShareInfo(tab: GameTab, language: AppLanguage): { title: string; text: string; url: string } {
  const info = GAME_SHARE_INFO[tab];
  const bn = language === 'bn';
  return {
    title: bn ? info.title[0] : info.title[1],
    text: bn ? info.text[0] : info.text[1],
    url: `${window.location.origin}${withAppBase(info.path)}`,
  };
}

// --- Types & Interfaces ---
type Phase = 'intro' | 'observe' | 'review' | 'diagnose' | 'measure' | 'think' | 'act' | 'summary';
type Difficulty = 'easy' | 'medium' | 'hard';

interface DifficultySettings {
  multiplier: number;
  maxHints: number;
  hintCost: number;
  label: string;
  description: string;
}

const SKILL_AREAS = [
  { label: 'মাঠ পর্যবেক্ষণ', achievement: 'perfect_scout' },
  { label: 'রোগ নির্ণয়', achievement: 'sharp_eye' },
  { label: 'ক্ষতি পরিমাপ', achievement: 'master_surveyor' },
  { label: 'ঝুঁকি বিশ্লেষণ', achievement: 'risk_analyst' },
  { label: 'IPM সিদ্ধান্ত', achievement: 'ipm_strategist' },
] as const;

const DIFFICULTY_SETTINGS: Record<Difficulty, DifficultySettings> = {
  easy: {
    multiplier: 1,
    maxHints: 10,
    hintCost: 2,
    label: 'সহজ (Easy)',
    description: 'নতুনদের জন্য আদর্শ। বেশি হিন্ট এবং কম পয়েন্ট খরচ।'
  },
  medium: {
    multiplier: 1.5,
    maxHints: 5,
    hintCost: 5,
    label: 'মাঝারি (Medium)',
    description: 'অভিজ্ঞদের জন্য। সীমিত হিন্ট এবং মাঝারি চ্যালেঞ্জ।'
  },
  hard: {
    multiplier: 2,
    maxHints: 2,
    hintCost: 10,
    label: 'কঠিন (Hard)',
    description: 'কৃষি বিশেষজ্ঞদের জন্য। খুব কম হিন্ট এবং উচ্চ ঝুঁকি।'
  }
};

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
}

interface GameState {
  phase: Phase;
  score: number;
  findings: string[];
  unlockedAchievements: string[];
  difficulty: Difficulty;
  hintsUsed: number;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: 'perfect_scout', title: 'নিখুঁত পর্যবেক্ষক (Perfect Scout)', description: 'মাঠের সবকটি লক্ষণ সঠিকভাবে খুঁজে বের করেছেন।', icon: Eye, color: 'text-blue-500' },
  { id: 'sharp_eye', title: 'তীক্ষ্ণ দৃষ্টি (Sharp Eye)', description: 'প্রথম চেষ্টাতেই সঠিক রোগ নির্ণয় করেছেন।', icon: Brain, color: 'text-purple-500' },
  { id: 'master_surveyor', title: 'দক্ষ পরিমাপক (Master Surveyor)', description: 'ক্ষতির পরিমাণ নিখুঁতভাবে পরিমাপ করেছেন।', icon: Ruler, color: 'text-amber-500' },
  { id: 'risk_analyst', title: 'ঝুঁকি বিশ্লেষক (Risk Analyst)', description: 'পরিবেশ ও আবহাওয়ার ঝুঁকি সঠিকভাবে বুঝতে পেরেছেন।', icon: CloudSun, color: 'text-sky-500' },
  { id: 'ipm_strategist', title: 'আইপিএম বিশেষজ্ঞ (IPM Strategist)', description: 'সঠিক ও টেকসই বালাই ব্যবস্থাপনা গ্রহণ করেছেন।', icon: ShieldCheck, color: 'text-emerald-500' },
  { id: 'smart_farmer', title: 'স্মার্ট কৃষিবিদ (Smart Farmer)', description: '১০০/১০০ স্কোর নিয়ে সিমুলেশন সম্পন্ন করেছেন।', icon: Trophy, color: 'text-yellow-500' },
  { id: 'quick_learner', title: 'দ্রুত শিক্ষার্থী (Quick Learner)', description: 'সফলভাবে সিমুলেশনটি সম্পন্ন করেছেন।', icon: Zap, color: 'text-orange-500' },
  // --- Arcade achievements (unlocked via localStorage-backed arcade store) ---
  { id: 'first_game', title: 'খেলার সূচনা (First Harvest)', description: 'আর্কেডের প্রথম মিনি-গেমটি খেলেছেন।', icon: Gamepad2, color: 'text-green-400' },
  { id: 'perfect_quiz', title: 'জ্ঞানী কৃষক (Quiz Master)', description: 'ক্রপ কুইকফায়ারে ১০/১০ সঠিক উত্তর দিয়েছেন।', icon: Trophy, color: 'text-yellow-400' },
  { id: 'match_expert', title: 'তীক্ষ্ণ চোখ (Match Wizard)', description: 'লক্ষণ-কারণ মিলানে নিখুঁত দক্ষতা দেখিয়েছেন।', icon: Brain, color: 'text-purple-400' },
  { id: 'all_games', title: 'দ্রুত অনুশীলন চ্যাম্পিয়ন (Quick Arcade Champion)', description: 'চারটি দ্রুত অনুশীলন মিনি-গেমেই অন্তত একবার খেলেছেন।', icon: Medal, color: 'text-amber-400' },
  { id: 'streak_3', title: 'ধারাবাহিক পর্যবেক্ষক (3-Day Streak)', description: 'টানা ৩ দিন আর্কেডে খেলেছেন।', icon: Flame, color: 'text-orange-400' },
  { id: 'streak_7', title: 'অমলিন সাধক (7-Day Streak)', description: 'টানা ৭ দিন আর্কেডে খেলেছেন — সত্যিকারের নিয়মিত পর্যবেক্ষক!', icon: Star, color: 'text-pink-400' },
  { id: 'snake3d_gold', title: 'মাঠ সাপ মাস্টার (Field Snake Master)', description: 'ফিল্ড স্নেক ৩ডিতে ১০০+ পয়েন্ট সংগ্রহ করেছেন।', icon: Worm, color: 'text-green-500' },
  { id: 'triangle_master', title: 'রোগ ত্রিভুজ বিশেষজ্ঞ (Triangle Expert)', description: 'রোগের ত্রিভুজ ৩ডিতে ১২০+ পয়েন্ট অর্জন করেছেন।', icon: Triangle, color: 'text-cyan-500' },
  { id: 'patch_master', title: 'যন্ত্রাংশ শিকারি (Parts Hunter)', description: 'ভাঙা অংশ মেলান ৩ডিতে ১২০+ পয়েন্ট অর্জন করেছেন।', icon: Puzzle, color: 'text-orange-500' },
  { id: 'all_3d', title: '৩ডি চ্যাম্পিয়ন (3D Champion)', description: 'তিনটি ৩ডি মিনি-গেমেই অন্তত একবার খেলেছেন।', icon: Box, color: 'text-sky-500' },
  { id: 'all_arcade_games', title: 'পূর্ণাঙ্গ আর্কেড চ্যাম্পিয়ন (All-Games Champion)', description: 'সাতটি আর্কেড গেমেই অন্তত একবার খেলেছেন।', icon: Trophy, color: 'text-amber-500' }
];

// --- CABI Terminology Constants ---
const CABI_TERMS = {
  observe: "মাঠ পর্যবেক্ষণ ও লক্ষণ অনুসন্ধান (Scouting & Symptom Observation)",
  diagnose: "সমস্যা চিহ্নিতকরণ ও কারণ বিশ্লেষণ (Diagnosis & Cause Analysis)",
  measure: "ক্ষতির মাত্রা ও রোগের বিস্তার (Disease Incidence Assessment)",
  think: "পরিবেশ, আবহাওয়া ও ঝুঁকি পর্যালোচনা (Risk & Context Evaluation)",
  act: "সমন্বিত বালাই ব্যবস্থাপনা ও সিদ্ধান্ত (IPM & Decision Making)"
};

// --- Diagnosis session persistence (this browser only; never a credential) ---
const DIAGNOSIS_SESSION_KEY = 'krishi-diagnosis-session-v1';
const DIAGNOSIS_SESSION_VERSION = 1;
const DIAGNOSIS_PHASES: Phase[] = ['intro', 'observe', 'review', 'diagnose', 'measure', 'think', 'act', 'summary'];

const DIAGNOSIS_PHASE_LABELS: Record<Phase, { bn: string; en: string }> = {
  intro: { bn: 'পরিচিতি', en: 'Intro' },
  observe: { bn: 'মাঠ পর্যবেক্ষণ', en: 'Field observation' },
  review: { bn: 'প্রমাণ পর্যালোচনা', en: 'Evidence review' },
  diagnose: { bn: 'কারণ নির্ণয়', en: 'Cause diagnosis' },
  measure: { bn: 'ক্ষতি পরিমাপ', en: 'Damage assessment' },
  think: { bn: 'ঝুঁকি বিশ্লেষণ', en: 'Risk analysis' },
  act: { bn: 'ব্যবস্থাপনা সিদ্ধান্ত', en: 'Management decision' },
  summary: { bn: 'ফলাফল সারসংক্ষেপ', en: 'Summary' },
};

const sanitizeDiagnosisSession = (raw: unknown): GameState | null => {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as { v?: unknown; state?: unknown };
  if (parsed.v !== DIAGNOSIS_SESSION_VERSION || !parsed.state || typeof parsed.state !== 'object') return null;
  const state = parsed.state as Record<string, unknown>;
  const phase = state.phase;
  // intro/summary are never restored: a finished or fresh game starts clean.
  if (typeof phase !== 'string' || phase === 'intro' || phase === 'summary' || !DIAGNOSIS_PHASES.includes(phase as Phase)) return null;
  const difficulty: Difficulty = state.difficulty === 'medium' || state.difficulty === 'hard' ? state.difficulty : 'easy';
  const score = Number(state.score);
  const hintsUsed = Number(state.hintsUsed);
  const findings = Array.isArray(state.findings)
    ? state.findings.filter((item): item is string => typeof item === 'string' && item.length > 0 && item.length <= 200).slice(0, 64)
    : [];
  const unlockedAchievements = Array.isArray(state.unlockedAchievements)
    ? state.unlockedAchievements.filter((item): item is string => typeof item === 'string' && ACHIEVEMENTS.some((a) => a.id === item)).slice(0, ACHIEVEMENTS.length)
    : [];
  return {
    phase: phase as Phase,
    score: Number.isFinite(score) ? Math.min(100000, Math.max(0, Math.round(score))) : 0,
    findings,
    unlockedAchievements,
    difficulty,
    hintsUsed: Number.isFinite(hintsUsed) ? Math.min(999, Math.max(0, Math.round(hintsUsed))) : 0,
  };
};

function loadDiagnosisSession(): GameState | null {
  try {
    const raw = localStorage.getItem(DIAGNOSIS_SESSION_KEY);
    if (!raw) return null;
    return sanitizeDiagnosisSession(JSON.parse(raw));
  } catch {
    return null;
  }
}

function saveDiagnosisSession(state: GameState): void {
  try {
    if (state.phase === 'intro' || state.phase === 'summary') {
      localStorage.removeItem(DIAGNOSIS_SESSION_KEY);
      return;
    }
    localStorage.setItem(
      DIAGNOSIS_SESSION_KEY,
      JSON.stringify({ v: DIAGNOSIS_SESSION_VERSION, state, updatedAt: new Date().toISOString() }),
    );
  } catch {
    /* private mode — the session simply won't persist */
  }
}

/** Utility — clears the stored diagnosis session without touching journey progress. */
function resetDiagnosisSession(): void {
  try {
    localStorage.removeItem(DIAGNOSIS_SESSION_KEY);
  } catch {
    /* ignore */
  }
}

const ENCYCLOPEDIA_DATA = [
  {
    id: 'blb',
    title: 'ব্যাকটেরিয়া জনিত ধসা রোগ (BLB)',
    category: 'রোগ (Disease)',
    desc: 'এটি ধানের একটি মারাত্মক ব্যাকটেরিয়া জনিত রোগ। পাতার কিনারা বরাবর ঢেউখেলানো হলুদ বা সাদাটে দাগ দেখা যায়।',
    symptoms: ['পাতার কিনারা শুকিয়ে যাওয়া', 'ঢেউখেলানো হলুদ দাগ', 'গাছ দ্রুত শুকিয়ে যাওয়া'],
    management: ['ইউরিয়া সার বন্ধ করা', 'জমির পানি বের করে দেওয়া', 'পটাশ সার প্রয়োগ করা'],
    icon: FlaskConical,
    color: 'bg-red-100 text-red-600'
  },
  {
    id: 'blast',
    title: 'ধানের ব্লাস্ট রোগ (Rice Blast)',
    category: 'রোগ (Disease)',
    desc: 'ছত্রাকজনিত এই রোগে পাতার ওপর চোখের মতো বা নৌকার মতো দাগ পড়ে। এটি ধান গাছের পাতা, গিঁট এবং শীষ আক্রমণ করে।',
    symptoms: ['পাতায় চোখের মতো দাগ', 'গিঁট কালো হয়ে ভেঙে যাওয়া', 'শীষ সাদা হয়ে যাওয়া (চিটা)'],
    management: ['প্রতিরোধক জাত ব্যবহার', 'জমিতে পর্যাপ্ত পানি রাখা', 'সুষম সার প্রয়োগ'],
    icon: FlaskConical,
    color: 'bg-orange-100 text-orange-600'
  },
  {
    id: 'bph',
    title: 'বাদামী গাছ ফড়িং (BPH)',
    category: 'পোকা (Pest)',
    desc: 'এই পোকা ধান গাছের গোড়ায় বসে রস চুষে খায়, ফলে গাছ পুড়ে যাওয়ার মতো দেখায় যাকে "হপার বার্ন" বলে।',
    symptoms: ['গাছের গোড়ায় পোকার উপস্থিতি', 'গাছ পুড়ে যাওয়ার মতো হলুদ হওয়া', 'চক্রাকারে গাছ মরে যাওয়া'],
    management: ['আলোক ফাঁদ ব্যবহার', 'বিলি পদ্ধতি অনুসরণ', 'হাঁস পালন'],
    icon: Bug,
    color: 'bg-amber-100 text-amber-600'
  },
  {
    id: 'gallmidge',
    title: 'নলি মাছি (Gall Midge)',
    category: 'পোকা (Pest)',
    desc: 'এই পোকার আক্রমণে ধানের কুশি পেঁয়াজ পাতার মতো হয়ে যায়, যাকে "পেঁয়াজ পাতা" বা "সিলভার শুট" বলে।',
    symptoms: ['কুশি পেঁয়াজ পাতার মতো হওয়া', 'শীষ না আসা', 'গাছ খাটো হয়ে যাওয়া'],
    management: ['আলোক ফাঁদ ব্যবহার', 'সুষম পটাশ সার প্রয়োগ', 'প্রতিরোধক জাত চাষ'],
    icon: Bug,
    color: 'bg-slate-100 text-slate-600'
  },
  {
    id: 'etl',
    title: 'অর্থনৈতিক দ্বারপ্রান্ত (ETL)',
    category: 'পরিমাপ (Measurement)',
    desc: 'পোকা বা রোগের এমন একটি পর্যায় যখন দমন ব্যবস্থা গ্রহণ না করলে ফসলের আর্থিক ক্ষতি দমনের খরচের চেয়ে বেশি হয়।',
    symptoms: ['ক্ষতির শতাংশ পরিমাপ', 'আক্রান্ত গাছের সংখ্যা গণনা'],
    management: ['নিয়মিত মাঠ পর্যবেক্ষণ', 'সঠিক সময়ে সিদ্ধান্ত গ্রহণ'],
    icon: Ruler,
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 'biocontrol',
    title: 'জৈবিক দমন (Biological Control)',
    category: 'পদ্ধতি (Method)',
    desc: 'ক্ষতিকারক পোকা দমনের জন্য বন্ধু পোকা, পাখি বা অন্যান্য প্রাকৃতিক শত্রুর ব্যবহার। এটি পরিবেশবান্ধব পদ্ধতি।',
    symptoms: ['বন্ধু পোকার উপস্থিতি', 'প্রাকৃতিক ভারসাম্য রক্ষা', 'বিষমুক্ত ফসল'],
    management: ['বন্ধু পোকা সংরক্ষণ', 'পার্চিং (ডাল পোতা)', 'রাসায়নিক বিষ পরিহার'],
    icon: ShieldCheck,
    color: 'bg-emerald-100 text-emerald-600'
  },
  {
    id: 'ipm',
    title: 'সমন্বিত বালাই ব্যবস্থাপনা (IPM)',
    category: 'পদ্ধতি (Method)',
    desc: 'পরিবেশকে রক্ষা করে পোকা ও রোগ দমনের একটি বিজ্ঞানসম্মত পদ্ধতি। এতে রাসায়নিকের চেয়ে সাংস্কৃতিক ও জৈবিক দমনে গুরুত্ব দেওয়া হয়।',
    symptoms: ['সাংস্কৃতিক দমন', 'যান্ত্রিক দমন', 'জৈবিক দমন', 'রাসায়নিক দমন (সর্বশেষ উপায়)'],
    management: ['আলোর ফাঁদ ব্যবহার', 'উপকারী পোকা সংরক্ষণ', 'সুষম সার ব্যবহার'],
    icon: ShieldCheck,
    color: 'bg-green-100 text-green-600'
  },
  {
    id: 'abiotic',
    title: 'অজীবজ সমস্যা (Abiotic Stress)',
    category: 'পরিবেশ (Environment)',
    desc: 'জীবিত কোনো মাধ্যম ছাড়াই যখন ফসলের ক্ষতি হয়। যেমন: খরা, অতিরিক্ত লবণাক্ততা বা পুষ্টির অভাব।',
    symptoms: ['পাতার রঙ পরিবেশন', 'গাছের বৃদ্ধি কমে যাওয়া'],
    management: ['সঠিক সেচ ব্যবস্থাপনা', 'সুষম সার প্রয়োগ'],
    icon: ThermometerSun,
    color: 'bg-blue-100 text-blue-600'
  },
  {
    id: 'scouting',
    title: 'মাঠ পর্যবেক্ষণ (Scouting)',
    category: 'পদ্ধতি (Method)',
    desc: 'মাঠের বিভিন্ন পয়েন্ট থেকে নমুনা সংগ্রহ করে ফসলের অবস্থা বোঝার প্রক্রিয়া। সাধারণত "W" প্যাটার্নে হাঁটতে হয়।',
    symptoms: ['পুরো মাঠ কভার করা', 'এলোমেলোভাবে নমুনা না নেওয়া'],
    management: ['সপ্তাহে অন্তত দুইবার পর্যবেক্ষণ'],
    icon: Eye,
    color: 'bg-purple-100 text-purple-600'
  }
];

const Encyclopedia = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-green-950/90 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-green-900 w-full max-w-4xl max-h-[85vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border-2 border-yellow-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-yellow-500/30 flex justify-between items-center bg-green-800">
              <div className="flex items-center gap-3">
                <div className="bg-yellow-500 text-green-950 p-2 rounded-xl">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white italic">কৃষি বিশ্বকোষ (Encyclopedia)</h2>
                  <p className="text-xs font-bold text-yellow-400 uppercase tracking-widest">স্মার্ট কৃষকের জ্ঞান ভাণ্ডার</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-green-700 rounded-full transition-colors text-yellow-400 hover:text-white"
              >
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1 space-y-3 max-h-[50vh] md:max-h-none overflow-y-auto pr-1 md:pr-0 md:overflow-visible">
                {ENCYCLOPEDIA_DATA.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-3 border-2
                      ${selectedId === item.id 
                        ? 'bg-yellow-500 border-yellow-400 text-green-950 shadow-lg scale-[1.02]' 
                        : 'bg-green-800 border-green-700 hover:border-yellow-500/50 text-white'}
                    `}
                  >
                    <item.icon className={`w-5 h-5 ${selectedId === item.id ? 'text-green-950' : 'text-yellow-400'}`} />
                    <span className="font-bold text-sm">{item.title}</span>
                  </button>
                ))}
              </div>

              <div className="md:col-span-2 bg-green-800 rounded-3xl p-8 border border-green-700">
                {selectedId ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedId}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-6"
                    >
                      {(() => {
                        const item = ENCYCLOPEDIA_DATA.find(i => i.id === selectedId)!;
                        return (
                          <>
                            <div className="flex items-center gap-4">
                              <div className={`p-4 rounded-2xl ${item.color}`}>
                                <item.icon className="w-10 h-10" />
                              </div>
                              <div>
                                <div className="text-xs font-black uppercase tracking-widest text-yellow-400">{item.category}</div>
                                <h3 className="text-2xl font-black text-white">{item.title}</h3>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <p className="text-white/90 font-medium leading-relaxed text-lg">
                                {item.desc}
                              </p>

                              <div className="grid sm:grid-cols-2 gap-4">
                                <div className="bg-green-900 p-5 rounded-2xl border border-green-700 shadow-sm">
                                  <h4 className="font-black text-yellow-400 mb-3 flex items-center gap-2">
                                    <Search className="w-4 h-4" /> লক্ষণসমূহ
                                  </h4>
                                  <ul className="space-y-2">
                                    {item.symptoms.map((s, i) => (
                                      <li key={i} className="text-sm text-white/80 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-red-400 rounded-full" /> {s}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div className="bg-green-900 p-5 rounded-2xl border border-green-700 shadow-sm">
                                  <h4 className="font-black text-yellow-400 mb-3 flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4" /> ব্যবস্থাপনা
                                  </h4>
                                  <ul className="space-y-2">
                                    {item.management.map((m, i) => (
                                      <li key={i} className="text-sm text-white/80 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full" /> {m}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <BookOpen className="w-20 h-20 text-yellow-400/50" />
                    <p className="font-bold text-white/60">বাম পাশ থেকে একটি বিষয় নির্বাচন করুন</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const VisualAidTooltip = ({ text, children }: { text: string, children: React.ReactNode }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-green-900 text-white text-xs rounded-lg shadow-xl z-[60] text-center pointer-events-none border border-yellow-500/30"
          >
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-green-900 rotate-45 border-r border-b border-yellow-500/30" />
            {text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Components ---
const FarmerAvatar = ({ className = "w-12 h-12", mood = "normal" }: { className?: string, mood?: "normal" | "happy" | "sad" | "thinking" | "walking" }) => {
  const variants: Variants = {
    normal: { y: [0, -2, 0], transition: { repeat: Infinity, duration: 2, ease: "easeInOut" } },
    walking: { y: [0, -6, 0], rotate: [-5, 5, -5], transition: { repeat: Infinity, duration: 0.4, ease: "easeInOut" } },
    happy: { y: [0, -8, 0], transition: { repeat: Infinity, duration: 0.6, ease: "easeOut" } },
    sad: { y: 2, scaleY: 0.95, transition: { duration: 0.5 } },
    thinking: { y: [0, -2, 0], rotate: [0, -2, 2, 0], transition: { repeat: Infinity, duration: 3, ease: "easeInOut" } }
  };

  return (
    <motion.div 
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      variants={variants}
      animate={mood}
    >
      <div className="absolute inset-0 bg-amber-100 rounded-full border-2 border-amber-600 shadow-md overflow-hidden flex items-end justify-center">
        <div className="w-3/4 h-[45%] bg-emerald-600 rounded-t-3xl" />
      </div>
      <div className="absolute top-[35%] w-[55%] h-[45%] bg-orange-200 rounded-full border border-orange-300 flex flex-col items-center justify-center gap-0.5">
        <motion.div 
          className="flex gap-2 w-full justify-center px-1"
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ repeat: Infinity, duration: 4, times: [0, 0.45, 0.5, 0.55, 1] }}
        >
          <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
          <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
        </motion.div>
        {mood === 'happy' && <div className="w-3 h-1.5 border-b-2 border-slate-800 rounded-b-full mt-0.5" />}
        {mood === 'sad' && <div className="w-3 h-1.5 border-t-2 border-slate-800 rounded-t-full mt-1" />}
        {(mood === 'normal' || mood === 'walking') && <div className="w-3 h-0.5 bg-slate-800 mt-1" />}
        {mood === 'thinking' && <div className="w-2 h-2 border-2 border-slate-800 rounded-full mt-0.5" />}
      </div>
      <div className="absolute top-[10%] w-[80%] h-[30%] bg-amber-500 rounded-t-full z-10" />
      <div className="absolute top-[35%] w-[110%] h-2 bg-amber-600 rounded-full z-10 shadow-sm" />
      
      <AnimatePresence>
        {mood === 'thinking' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
            className="absolute -top-2 -right-2 flex flex-col items-end gap-1 z-20"
          >
            <div className="w-1.5 h-1.5 bg-slate-200 rounded-full border border-slate-300" />
            <div className="w-2.5 h-2.5 bg-slate-200 rounded-full border border-slate-300 mr-1" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const AvatarDialog = ({ text, mood = "normal", autoRead = false }: { text: string, mood?: "normal" | "happy" | "sad" | "thinking" | "walking", autoRead?: boolean }) => {
  useEffect(() => {
    if (!autoRead) return;
    const timer = window.setTimeout(() => speakDevice(text), 300);
    return () => {
      window.clearTimeout(timer);
      stopDeviceSpeech();
    };
  }, [autoRead, text]);

  return (
    <div className="flex items-start max-w-2xl">
      <FarmerAvatar className="w-16 h-16" mood={mood} />
      <motion.div
        initial={{ opacity: 0, x: -10, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="bg-green-800 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-yellow-500/30 relative ml-3 mt-2"
      >
        <div className="absolute -left-2 top-0 w-4 h-4 bg-green-800 border-l border-t border-yellow-500/30 transform -skew-x-12" />
        <div className="relative z-10 flex items-start gap-3">
          <p className="text-white font-medium leading-relaxed flex-1">{text}</p>
          <button
            type="button"
            onClick={() => speakDevice(text)}
            className="shrink-0 rounded-lg p-1.5 text-yellow-300 transition hover:bg-yellow-400/15 hover:text-yellow-200"
            title="এই নির্দেশনা আবার শুনুন"
            aria-label="এই নির্দেশনা আবার শুনুন"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// Context handed to the AI endpoint when a player asks for a hint. The built-in
// Bengali hint is always shown first, so an AI result only upgrades it.
const AI_PHASE_CONTEXT: Record<string, string> = {
  observe:
    'কৃষক বাংলাদেশে ধানের জমিতে প্রাথমিক লক্ষণ খুঁজছেন। লক্ষণ ছড়িয়ে পড়ার আগেই তা শনাক্ত করতে হবে।',
  diagnose: 'কৃষক জমির লক্ষণ দেখেছেন এবং এখন রোগ বা পোকা শনাক্ত করতে চাইছেন।',
  measure:
    'কৃষককে আক্রান্ত জমির হিসাব করতে হবে এবং দমনের খরচের সঙ্গে ফসলের ক্ষতির তুলনা করতে হবে।',
  think: 'কৃষককে আবহাওয়া ও মাঠের ঝুঁকি বিবেচনা করে সিদ্ধান্ত নিতে হবে।',
  act: 'কৃষককে ধানের ঝুঁকি মোকাবিলার জন্য সমন্বিত বালাই ব্যবস্থাপনা (IPM) পদ্ধতি বেছে নিতে হবে।',
};

const HintButton = ({
  hint,
  onUse,
  score,
  soundEnabled,
  difficulty,
  hintsUsed,
  phase,
  context,
}: {
  hint: string;
  onUse: () => void;
  score: number;
  soundEnabled: boolean;
  difficulty: Difficulty;
  hintsUsed: number;
  phase?: string;
  context?: string;
}) => {
  const [show, setShow] = useState(false);
  const [used, setUsed] = useState(false);
  const [aiHint, setAiHint] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const settings = DIFFICULTY_SETTINGS[difficulty];
  const isExhausted = hintsUsed >= settings.maxHints && !used;

  const handleUse = async () => {
    if (used) {
      setShow(!show);
      playSound('click', soundEnabled);
      return;
    }
    if (isExhausted || score < settings.hintCost) return;
    onUse();
    setUsed(true);
    setShow(true);
    // Reset AI hint state when hint is used, so a new request can be made
    // if the user interacts with the hint UI again later.
    setAiHint(null);
    setLoadingAi(false);
  };

  return (
    <div className="relative">
      <button
        onClick={handleUse}
        disabled={isExhausted && !used}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-sm
          ${used 
            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' 
            : isExhausted
              ? 'bg-green-900/50 text-white/40 cursor-not-allowed border border-green-700'
              : score >= settings.hintCost 
                ? 'bg-green-800 text-yellow-400 hover:bg-green-700 border border-yellow-500/30' 
                : 'bg-green-900/50 text-white/40 cursor-not-allowed border border-green-700'}
        `}
      >
        <Lightbulb className={`w-4 h-4 ${used ? 'fill-yellow-400 text-yellow-400' : ''}`} />
        {used 
          ? (show ? 'হিন্ট লুকান' : 'হিন্ট দেখুন') 
          : isExhausted 
            ? 'হিন্ট শেষ' 
            : `হিন্ট নিন (-${settings.hintCost} পয়েন্ট)`}
      </button>
      
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full mb-3 right-0 w-64 p-4 bg-green-800 border-2 border-yellow-500/50 rounded-2xl shadow-xl z-50 text-yellow-100 text-sm font-medium leading-relaxed"
          >
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-green-800 border-r-2 border-b-2 border-yellow-500/50 transform rotate-45" />
            {loadingAi ? 'হিন্ট তৈরি হচ্ছে...' : (aiHint ?? hint)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Splash Screen Component ---
const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    const skipTimer = setTimeout(() => setCanSkip(true), 1000);
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 30);
    return () => { clearInterval(timer); clearTimeout(skipTimer); };
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] bg-green-950 flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="text-center space-y-8"
      >
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 w-40 h-40 mx-auto"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-yellow-400 rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-green-400 rounded-full" />
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-2 h-2 bg-emerald-400 rounded-full" />
            <div className="absolute top-1/2 right-0 -translate-y-1/2 w-2 h-2 bg-lime-400 rounded-full" />
          </motion.div>
          <div className="w-40 h-40 mx-auto flex items-center justify-center">
            <Wheat className="w-20 h-20 text-yellow-400" />
          </div>
        </div>
        
        <div>
          <h1 className="text-4xl font-black text-white italic mb-2">স্মার্ট কৃষক</h1>
          <p className="text-yellow-400 text-lg font-medium">Smart Farmer</p>
        </div>

        <div className="w-64 mx-auto">
          <div className="h-2 bg-green-900 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-white/60 text-sm mt-2 font-medium">লোড হচ্ছে... {progress}%</p>
        </div>
      </motion.div>

      <AnimatePresence>
        {canSkip && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={onComplete}
            className="absolute bottom-8 px-6 py-2 rounded-full text-white/50 hover:text-white/80 hover:bg-white/5 text-sm font-medium transition-all active:scale-95"
          >
            এড়িয়ে যান (Skip) →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- Rating System Component ---
interface RatingData {
  overall: number;
  usability: number;
  learning_value: number;
  performance: number;
  feedback: string;
  wouldRecommend: boolean | null;
  wantsNewGame: boolean;
  newGameSuggestions: string;
  publishConsent: boolean;
}

const RatingModal = ({ 
  isOpen, 
  onClose, 
  score,
  scoreUnit,
  gameTitle,
  gameId,
  onShowRating
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  score: number;
  scoreUnit: string;
  gameTitle: string;
  gameId: string;
  onShowRating: (rating: RatingData, gameId: string) => Promise<void>;
}) => {
  const [rating, setRating] = useState<RatingData>({
    overall: 0,
    usability: 0,
    learning_value: 0,
    performance: 0,
    feedback: '',
    wouldRecommend: null,
    wantsNewGame: false,
    newGameSuggestions: '',
    publishConsent: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Hover is tracked per row: a single shared value used to light up stars
  // in every category at once, which made the preview misleading.
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);

  // Reopening the modal (e.g. to rate another game) always starts on the form.
  useEffect(() => {
    if (isOpen) setSubmitted(false);
  }, [isOpen]);

  const handleStarClick = (category: keyof RatingData, value: number) => {
    setRating(prev => ({ ...prev, [category]: value }));
  };

  const EMOJI_REACTIONS = [
    { emoji: '🎉', label: 'অসাধারণ' },
    { emoji: '😊', label: 'ভালো' },
    { emoji: '😐', label: 'মোটামুটি' },
    { emoji: '😕', label: 'মন্দ' },
  ];

  const handleSubmit = async () => {
    if (rating.overall === 0 || saving) return;
    setSaving(true);
    setSubmitError(null);
    try {
      await onShowRating(rating, gameId);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not save feedback. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderStars = (category: keyof RatingData, label: string) => (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="text-white font-medium sm:min-w-[120px]">{label}</span>
      <div className="flex gap-0.5 sm:gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            onClick={() => handleStarClick(category, value)}
            onMouseEnter={() => { setHoveredRow(category); setHoveredStar(value); }}
            onMouseLeave={() => { setHoveredRow(null); setHoveredStar(0); }}
            className="transition-transform hover:scale-110"
          >
            <Star 
              className={`h-6 w-6 transition-colors sm:h-8 sm:w-8 ${
                value <= (hoveredRow === category ? hoveredStar : rating[category] as number)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-white/30'
              }`} 
            />
          </button>
        ))}
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] flex items-start justify-center overflow-y-auto overscroll-contain p-2 bg-green-950/95 backdrop-blur-md sm:items-center sm:p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="max-h-[calc(100dvh-1rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border-2 border-yellow-500/30 bg-gradient-to-br from-green-900 to-green-950 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-[2.5rem]"
        >
          {!submitted ? (
            <>
              <div className="sticky top-0 z-20 border-b border-yellow-500/30 bg-green-800 p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-yellow-500 text-green-950 p-2 rounded-xl">
                      <Star className="w-6 h-6 fill-current" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-white italic">আপনার মতামত দিন</h2>
                      <p className="text-sm font-bold text-yellow-300">{gameTitle}</p>
                      <p className="text-sm text-yellow-400">গেমটি কেমন ছিল?</p>
                    </div>
                  </div>
                  <button 
                    onClick={onClose}
                    className="p-2 hover:bg-green-700 rounded-full transition-colors text-yellow-400 hover:text-white"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <div className="space-y-5 p-4 sm:space-y-6 sm:p-8">
                <div className="text-center mb-6">
                  <div className="text-6xl font-black text-yellow-400 mb-2">{score}{scoreUnit ? <span className="text-2xl text-white/60">{scoreUnit}</span> : null}</div>
                  <p className="text-white/80">আপনার স্কোর</p>
                </div>

                <div className="space-y-4">
                  {renderStars('overall', 'সামগ্রিক রেটিং')}
                  {renderStars('usability', 'ব্যবহারের সহজতা')}
                  {renderStars('learning_value', 'শিক্ষামূলক মান')}
                  {renderStars('performance', 'চলার মান (পারফরম্যান্স)')}
                </div>

                {/* Emoji Reactions */}
                <div className="flex justify-center gap-2 sm:gap-3">
                  {EMOJI_REACTIONS.map((reaction) => (
                    <button
                      key={reaction.emoji}
                      onClick={() => setSelectedEmoji(selectedEmoji === reaction.emoji ? null : reaction.emoji)}
                      className={`text-2xl p-2 rounded-xl transition-all active:scale-90 ${
                        selectedEmoji === reaction.emoji 
                          ? 'bg-yellow-500/30 scale-110 ring-2 ring-yellow-400' 
                          : 'hover:bg-white/10 hover:scale-110'
                      }`}
                      title={reaction.label}
                    >
                      {reaction.emoji}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="text-white font-medium mb-2 block">আপনার মন্তব্য (ঐচ্ছিক)</span>
                    <textarea
                      value={rating.feedback}
                      onChange={(e) => setRating(prev => ({ ...prev, feedback: e.target.value }))}
                      className="w-full p-4 rounded-2xl bg-green-800 border border-yellow-500/30 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 resize-none"
                      rows={3}
                      placeholder="গেম সম্পর্কে আপনার মতামত লিখুন..."
                    />
                  </label>
                  <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-white/65">
                    <input type="checkbox" checked={rating.publishConsent} onChange={(e) => setRating(prev => ({ ...prev, publishConsent: e.target.checked }))} className="mt-1 h-4 w-4 accent-yellow-400" />
                    <span>আমি সম্মতি দিচ্ছি—এই মন্তব্যটি নাম-পরিচয় ছাড়া প্রকাশের জন্য পর্যালোচনা করা যেতে পারে। অনুমোদন ছাড়া এটি প্রকাশ হবে না।</span>
                  </label>
                </div>

                {/* New Game Suggestions */}
                <div className="space-y-2">
                  <label className="block">
                    <span className="text-white font-bold mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-yellow-400" />
                      নতুন গেমের পরামর্শ দিন
                    </span>
                    <textarea
                      value={rating.newGameSuggestions}
                      onChange={(e) => setRating(prev => ({ ...prev, newGameSuggestions: e.target.value, wantsNewGame: e.target.value.length > 0 }))}
                      className="w-full p-4 rounded-2xl bg-green-800 border-2 border-yellow-500/30 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 resize-none text-base"
                      rows={3}
                      placeholder="নতুন কোন গেম চান? আপনার ধারণা লিখুন..."
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                  <button
                    onClick={() => setRating(prev => ({ ...prev, wouldRecommend: true }))}
                    className={`flex-1 p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 font-bold active:scale-95 ${
                      rating.wouldRecommend === true
                        ? 'bg-yellow-500 border-yellow-400 text-green-950' 
                        : 'bg-green-800 border-green-700 text-white hover:border-yellow-500/50'
                    }`}
                  >
                    <ThumbsUp className="w-5 h-5" />
                    অন্যদের সুপারিশ করব
                  </button>
                  <button
                    onClick={() => setRating(prev => ({ ...prev, wouldRecommend: prev.wouldRecommend === false ? null : false }))}
                    className={`flex-1 p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-2 font-bold active:scale-95 ${
                      rating.wouldRecommend === false
                        ? 'bg-red-500 border-red-400 text-white' 
                        : 'bg-green-800 border-green-700 text-white hover:border-red-500/50'
                    }`}
                  >
                    <ThumbsUp className="w-5 h-5 rotate-180" />
                    সুপারিশ করব না
                  </button>
                </div>

                {submitError && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{submitError}</p>}
                <button
                  onClick={handleSubmit}
                  disabled={rating.overall === 0 || saving}
                  className={`sticky bottom-0 z-10 w-full rounded-2xl border-t border-yellow-400/20 bg-green-950/95 py-4 font-black text-lg flex items-center justify-center gap-2 shadow-[0_-12px_24px_rgba(2,44,34,0.55)] transition-all ${
                    rating.overall > 0 
                      ? 'bg-yellow-500 text-green-950 hover:bg-yellow-400' 
                      : 'bg-green-800 text-white/40 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                  {saving ? 'জমা হচ্ছে…' : 'রেটিং জমা দিন'}
                </button>
              </div>
            </>
          ) : (
            <div className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="mb-6"
              >
                <div className="w-24 h-24 bg-yellow-500 rounded-full flex items-center justify-center mx-auto">
                  <Heart className="w-12 h-12 text-green-950 fill-current" />
                </div>
              </motion.div>
              
              <h3 className="text-3xl font-black text-white italic mb-4">ধন্যবাদ!</h3>
              <p className="text-white/80 text-lg mb-8">আপনার মূল্যবান মতামতের জন্য কৃতজ্ঞ। আমরা আপনার অভিজ্ঞতা আরও উন্নত করতে কাজ করছি।</p>

              <button
                onClick={onClose}
                className="bg-yellow-500 text-green-950 px-8 py-4 rounded-2xl font-black text-lg hover:bg-yellow-400 transition-colors"
              >
                বন্ধ করুন
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// --- 3D mini-game loading fallback ---
const Loading3D = ({ label }: { label: string }) => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 text-center" role="status">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-yellow-400/30 border-t-yellow-400" aria-hidden />
    <p className="text-sm font-black text-white/70">{label} · 3D গেম প্রস্তুত হচ্ছে…</p>
  </div>
);

// --- Smart Farmer Game 3 Tab Component ---
const GameFrameBackButton = ({ language, onBack }: { language: AppLanguage; onBack: () => void }) => (
  <button type="button" onClick={onBack} className="fixed left-3 top-3 z-[80] inline-flex h-10 items-center gap-2 rounded-xl border border-yellow-300/40 bg-green-950/95 px-3 text-xs font-black text-yellow-100 shadow-xl backdrop-blur focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'গেম হাব-এ ফিরুন' : 'Back to Game Hub'}>
    <ArrowLeft className="h-4 w-4" /> {language === 'bn' ? 'হাবে ফিরুন' : 'Back to Hub'}
  </button>
);

const GameAnythingTab = () => (
  <div className="absolute inset-0 h-[100dvh] w-full overflow-hidden bg-white">
    <iframe src={withAppBase('/games/diagnosis/game/index.html')} data-game-frame="scout" className="block h-full w-full border-0"
      title="Game-Anything: ধানের রোগ নির্ণয়" allow="fullscreen" />
  </div>
);

const SmartFarmerGame3Tab = ({ readAloud, language }: { readAloud: boolean; language: AppLanguage }) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const readCurrentScreen = () => {
    try {
      const raw = frameRef.current?.contentDocument?.body?.innerText ?? '';
      const spoken = raw.replace(/\s+/g, ' ').trim().slice(0, 1600);
      if (spoken) speakDevice(spoken, language === 'bn' ? 'bn-BD' : 'en-US');
    } catch {
      speakDevice(language === 'bn' ? 'স্মার্ট কৃষক গেমের নির্দেশনা পড়ুন এবং সিদ্ধান্ত নিন।' : 'Read the Smart Farmer game instructions and make your decisions.', language === 'bn' ? 'bn-BD' : 'en-US');
    }
  };
  useEffect(() => {
    if (!readAloud) return;
    const timer = window.setTimeout(readCurrentScreen, 350);
    return () => window.clearTimeout(timer);
  }, [readAloud, language]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="absolute inset-0 h-[100dvh] w-full overflow-hidden bg-white"
    >
      <iframe ref={frameRef} src={withAppBase('/smart_farmer_game_v3.html')} data-game-frame="farmer" className="block h-full w-full border-0" title="স্মার্ট কৃষক ৩.০" allow="fullscreen" />
      <button type="button" onClick={readCurrentScreen} className="absolute right-3 top-3 z-10 inline-flex items-center gap-2 rounded-xl border border-yellow-300/40 bg-green-950/90 px-3 py-2 text-xs font-black text-yellow-100 shadow-lg backdrop-blur hover:bg-green-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'বর্তমান পর্দা পড়ে শুনুন' : 'Read current screen aloud'}>
        <Volume2 className="h-4 w-4" /> {language === 'bn' ? 'পড়ে শুনুন' : 'Read screen'}
      </button>
    </motion.div>
  );
};

const PROFILE_ROLE_LABELS: Record<LearnerRole, string> = {
  farmer: 'কৃষক / কৃষি উদ্যোক্তা',
  student: 'শিক্ষার্থী',
  trainer: 'প্রশিক্ষক / পরামর্শদাতা',
  curious: 'কৃষি সম্পর্কে আগ্রহী',
};

const PROFILE_EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  new: 'একদম নতুন',
  some: 'কিছুটা অভিজ্ঞ',
  advanced: 'অভিজ্ঞ শিক্ষার্থী',
};

const PROFILE_DIVISIONS = ['ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ'];

const ProfileDialog = ({
  isOpen,
  profile,
  defaultReadAloud,
  onSave,
  onSkip,
  copy,
  language,
}: {
  isOpen: boolean;
  profile: UserProfile | null;
  defaultReadAloud: boolean;
  onSave: (profile: UserProfile) => void;
  onSkip: () => void;
  copy: AppCopy;
  language: AppLanguage;
}) => {
  const [form, setForm] = useState<UserProfile>({ ...DEFAULT_PROFILE, readAloud: defaultReadAloud });
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (isOpen) setForm({ ...(profile ?? DEFAULT_PROFILE), readAloud: profile?.readAloud ?? defaultReadAloud });
  }, [defaultReadAloud, isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onSkip(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onSkip]);

  if (!isOpen) return null;

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim().slice(0, 40);
    if (!name) { setNameError(true); return; }
    setNameError(false);
    onSave({ ...form, name });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex min-h-[100dvh] w-full items-stretch justify-center overflow-y-auto bg-slate-950/30 px-0 py-0 backdrop-blur-[1px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-dialog-title"
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          className="relative flex min-h-[100dvh] w-full max-w-none flex-col overflow-y-auto overscroll-contain bg-gradient-to-b from-green-950/35 via-green-950/45 to-green-950/85 shadow-2xl"
        >
          <div className="mx-auto w-full max-w-5xl border-b border-yellow-400/20 bg-green-900/45 p-4 backdrop-blur-md sm:p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-yellow-400 p-3 text-green-950"><UserRound className="h-6 w-6" /></div>
              <div>
                <h2 id="profile-dialog-title" className="text-2xl font-black text-white">{copy.profileTitle}</h2>
                <p className="mt-1 text-sm leading-6 text-green-100/75">{copy.profileDescription}</p>
                <p className="mt-3 max-w-3xl text-sm font-semibold leading-6 text-yellow-100/90">{language === 'bn' ? 'আপনার শেখার পথটা একটু নিজের মতো করে সাজিয়ে নিন—এই মাঠে প্রতিটি পদক্ষেপ আপনার পছন্দ ও গতিতে এগোবে।' : 'Shape your learning path. Every step in this field can move at your pace and reflect your preferences.'}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-yellow-200">
              <span title={language === 'bn' ? 'আপনার নাম, অঞ্চল ও শেখার পছন্দ শুধু এই ডিভাইসেই থাকে। কোনো অ্যাকাউন্ট দরকার নেই।' : 'Your name, region, and learning preferences stay on this device. No account is required.'} className="rounded-full border border-yellow-400/25 bg-yellow-400/10 px-3 py-1">{copy.storedHere}</span>
              <span className="rounded-full border border-green-300/20 bg-green-950/40 px-3 py-1">{copy.profileBadge}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-5xl space-y-4 p-4 sm:space-y-5 sm:p-6">
            <label className="block">
              <span className="mb-2 block text-sm font-black text-yellow-200" title={language === 'bn' ? 'আসল নাম না দিলেও চলবে—যে নামে স্বচ্ছন্দ, সেটিই লিখুন।' : 'You do not need your real name—choose any name that feels comfortable.'}>{copy.profileName}</span>
              <input
                maxLength={40}
                aria-invalid={nameError && !form.name.trim()}
                value={form.name}
                onChange={(event) => { update('name', event.target.value); setNameError(false); }}
                placeholder={copy.profileNamePlaceholder}
                className={`w-full rounded-xl border bg-green-950/70 px-4 py-3 text-white outline-none transition placeholder:text-white/35 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 ${nameError && !form.name.trim() ? 'border-red-400' : 'border-green-300/20'}`}
              />
              <span className="mt-1 block text-xs leading-5 text-green-100/55">{language === 'bn' ? 'আপনার মিশন শুরু হলে এই নামেই আপনাকে স্বাগত জানাব।' : 'We’ll use this name to welcome you into each mission.'}</span>
              {nameError && !form.name.trim() && <span className="mt-1 block text-xs font-bold text-red-300">{language === 'bn' ? 'একটি নাম লিখে মাঠে প্রবেশ করুন।' : 'Add a name before entering the field.'}</span>}
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-black text-yellow-200" title={language === 'bn' ? 'ভুল উত্তর নেই। আজ যে ভূমিকায় শিখছেন, সেটিই বেছে নিন।' : 'There is no wrong answer. Choose the role you are learning in today.'}>{copy.profileRole}</span>
                <select value={form.role} onChange={(event) => update('role', event.target.value as LearnerRole)} className="w-full rounded-xl border border-green-300/20 bg-green-950/70 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400">
                  {Object.keys(PROFILE_ROLE_LABELS).map((value) => <option key={value} value={value}>{copy.roleLabels[value as LearnerRole]}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-black text-yellow-200" title={language === 'bn' ? 'আপনার অবস্থান অনুসরণ করা হয় না। এটি শুধু শেখার প্রেক্ষাপট।' : 'Your location is not tracked. This is only a learning context.'}>{copy.profileDivision}</span>
                <select value={form.division} onChange={(event) => update('division', event.target.value)} className="w-full rounded-xl border border-green-300/20 bg-green-950/70 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400">
                  {copy.divisions.map((division) => <option key={division} value={division}>{language === 'bn' ? `${division} বিভাগ` : division}</option>)}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-black text-yellow-200" title={language === 'bn' ? 'নতুন হলে সহজ মিশন দিয়ে শুরু করুন; অভিজ্ঞ হলে কঠিন সূত্র বেছে নিন।' : 'Start with easier missions if you are new; choose harder clues if experienced.'}>{copy.profileExperience}</span>
              <select value={form.experience} onChange={(event) => update('experience', event.target.value as ExperienceLevel)} className="w-full rounded-xl border border-green-300/20 bg-green-950/70 px-4 py-3 text-sm text-white outline-none focus:border-yellow-400">
                {Object.keys(PROFILE_EXPERIENCE_LABELS).map((value) => <option key={value} value={value}>{copy.experienceLabels[value as ExperienceLevel]}</option>)}
              </select>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-yellow-400/20 bg-yellow-400/10 p-4">
              <input type="checkbox" checked={form.readAloud} onChange={(event) => update('readAloud', event.target.checked)} className="mt-1 h-4 w-4 accent-yellow-400" />
              <span className="flex-1" title={language === 'bn' ? 'চোখ মাঠে রাখুন, নির্দেশনা কানে শুনুন।' : 'Keep your eyes on the field and listen to the guidance.'}>
                <span className="flex items-center gap-2 font-black text-yellow-100"><Volume2 className="h-4 w-4" /> {copy.profileReadAloud}</span>
                <span className="mt-1 block text-xs leading-5 text-yellow-100/70">{copy.profileReadAloudDescription}</span>
              </span>
            </label>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-between">
              <button type="button" onClick={onSkip} className="rounded-xl px-4 py-3 text-sm font-bold text-white/60 transition hover:bg-white/5 hover:text-white">{copy.notNow}</button>
              <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-black text-green-950 transition hover:bg-yellow-300 active:scale-95"><CheckCircle className="h-5 w-5" /> {copy.saveAndStart}</button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const SettingsDialog = ({
  isOpen, language, readAloudEnabled, soundEnabled, reducedMotion,
  onClose, onLanguageChange, onReadAloudChange, onSoundChange, onReducedMotionChange, onResetProgress,
}: {
  isOpen: boolean; language: AppLanguage; readAloudEnabled: boolean; soundEnabled: boolean; reducedMotion: boolean;
  onClose: () => void; onLanguageChange: (value: AppLanguage) => void; onReadAloudChange: (value: boolean) => void;
  onSoundChange: (value: boolean) => void; onReducedMotionChange: (value: boolean) => void; onResetProgress: () => void;
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') { setConfirmReset(false); onClose(); } };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  const bn = language === 'bn';
  const settingRow = (title: string, description: string, checked: boolean, onChange: (value: boolean) => void, icon: React.ReactNode) => (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-green-200/15 bg-green-950/45 p-4 transition hover:border-yellow-300/40">
      <span className="rounded-xl bg-yellow-300/10 p-2 text-yellow-200">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block font-black text-white">{title}</span><span className="mt-1 block text-xs leading-5 text-green-100/65">{description}</span></span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-yellow-400" />
    </label>
  );
  return (
    <div className="fixed inset-0 z-[510] flex min-h-[100dvh] w-full items-stretch justify-center overflow-y-auto bg-slate-950/35 px-0 py-0 backdrop-blur-[2px]" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="settings-title" className="my-0 flex min-h-[100dvh] w-full max-w-none flex-col overflow-hidden rounded-none border-0 bg-gradient-to-b from-green-950/80 via-green-950/90 to-green-950 shadow-2xl">
        <header className="mx-auto flex w-full max-w-5xl items-start justify-between gap-4 border-b border-yellow-300/15 bg-green-900/40 p-5 backdrop-blur-md sm:p-6">
          <div><p className="text-xs font-black uppercase tracking-[.18em] text-yellow-200">{bn ? 'কম বাধা, বেশি শেখা।' : 'Less friction. More learning.'}</p><h2 id="settings-title" className="mt-1 text-2xl font-black text-white">{bn ? 'সেটিংস' : 'Settings'}</h2><p className="mt-1 text-sm text-green-100/70">{bn ? 'শেখার অভিজ্ঞতাটি আপনার মতো করে সাজান। শব্দ, ভাষা আর সহায়তা—সব আপনার নিয়ন্ত্রণে।' : 'Tune the experience to your style. Sound, language, and support are all in your hands.'}</p></div>
          <button type="button" onClick={() => { setConfirmReset(false); onClose(); }} className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white" aria-label={bn ? 'বন্ধ করুন' : 'Close'} title={bn ? 'এখন মাঠে ফিরুন' : 'Return to the field'}><X className="h-5 w-5" /></button>
        </header>
        <div className="mx-auto w-full max-w-5xl flex-1 space-y-3 p-5 sm:p-6">
          <section className="rounded-2xl border border-green-200/15 bg-green-950/45 p-4">
            <div className="mb-3 flex items-center gap-2 font-black text-yellow-100"><Languages className="h-5 w-5" />{bn ? 'ভাষা' : 'Language'}</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" aria-pressed={bn} onClick={() => onLanguageChange('bn')} title={bn ? 'বাংলায় মাঠের গল্প শুনুন ও পড়ুন।' : 'Read and hear the field story in Bangla.'} className={`rounded-xl border px-4 py-3 text-sm font-black transition ${bn ? 'border-yellow-300 bg-yellow-300 text-green-950' : 'border-white/15 bg-white/5 text-white'}`}>বাংলা</button>
              <button type="button" aria-pressed={!bn} onClick={() => onLanguageChange('en')} title={bn ? 'পুরো শেখার ইন্টারফেস ইংরেজিতে দেখুন।' : 'Switch to English for the full learning interface.'} className={`rounded-xl border px-4 py-3 text-sm font-black transition ${!bn ? 'border-yellow-300 bg-yellow-300 text-green-950' : 'border-white/15 bg-white/5 text-white'}`}>English</button>
            </div>
          </section>
          {settingRow(bn ? 'ডিভাইস ভয়েস' : 'Device voice', readAloudEnabled ? (bn ? 'নির্দেশনা শুনে শুনে খেলুন' : 'Play while listening to guidance') : (bn ? 'শুধু লেখা দেখে খেলুন' : 'Play with text only'), readAloudEnabled, onReadAloudChange, readAloudEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />)}
          {settingRow(bn ? 'গেমের শব্দ' : 'Game sounds', soundEnabled ? (bn ? 'সঠিক সিদ্ধান্তে শব্দে প্রতিক্রিয়া পান' : 'Get audio feedback when you make a good decision') : (bn ? 'শান্তভাবে অনুশীলন করুন' : 'Practise in a quiet mode'), soundEnabled, onSoundChange, <Music2 className="h-5 w-5" />)}
          {settingRow(bn ? 'অ্যানিমেশন' : 'Animation', reducedMotion ? (bn ? 'কম নড়াচড়া, একই শেখা' : 'Less motion, the same learning') : (bn ? 'জীবন্ত মাঠ, নরম গতির প্রতিক্রিয়া' : 'A more alive field with gentle motion'), !reducedMotion, (value) => onReducedMotionChange(!value), <Sparkles className="h-5 w-5" />)}
          <section className="rounded-2xl border border-red-300/25 bg-red-950/20 p-4">
            <div className="font-black text-red-100">{bn ? 'শেখার অগ্রগতি মুছুন' : 'Clear learning progress'}</div>
            <p className="mt-1 text-xs leading-5 text-red-100/65">{bn ? 'এই ডিভাইসের মিশন, স্কোর ও ধারাবাহিকতা মুছে যাবে।' : 'This removes missions, scores, and streak data from this device.'}</p>
            <button type="button" onClick={() => setConfirmReset(true)} title={bn ? 'এই ডিভাইসের মিশন, স্কোর ও ধারাবাহিকতা মুছে যাবে।' : 'This removes missions, scores, and streak data from this device.'} className="mt-3 w-full rounded-xl border border-red-300/35 bg-red-500/10 px-4 py-3 text-sm font-black text-red-100 transition hover:bg-red-500/20">{bn ? 'অগ্রগতি মুছুন' : 'Clear progress'}</button>
          </section>
          {confirmReset && (
            <section role="alertdialog" aria-modal="true" aria-labelledby="reset-confirm-title" className="rounded-2xl border-2 border-red-300/50 bg-red-950/55 p-4">
              <h3 id="reset-confirm-title" className="font-black text-red-100">{bn ? 'নিশ্চিতভাবে শুরু থেকে যেতে চান?' : 'Start again from the beginning?'}</h3>
              <p className="mt-2 text-sm leading-6 text-red-100/75">{bn ? 'আপনার প্রোফাইল থাকবে, কিন্তু শেখার অগ্রগতি, সেরা স্কোর ও ধারাবাহিকতা মুছে যাবে। এই কাজ ফিরিয়ে নেওয়া যাবে না।' : 'Your profile will remain, but learning progress, best scores, and streaks will be removed. This cannot be undone.'}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="rounded-xl border border-white/20 px-3 py-3 text-xs font-black text-white">{bn ? 'না, অগ্রগতি রাখুন' : 'No, keep my progress'}</button>
                <button type="button" onClick={() => { setConfirmReset(false); onResetProgress(); }} className="rounded-xl bg-red-500 px-3 py-3 text-xs font-black text-white">{bn ? 'হ্যাঁ, শুরু থেকে যাই' : 'Yes, start over'}</button>
              </div>
            </section>
          )}
          <button type="button" onClick={() => { setConfirmReset(false); onClose(); }} className="w-full rounded-xl bg-yellow-300 px-4 py-3 font-black text-green-950 transition hover:bg-yellow-200">{bn ? 'এখন মাঠে ফিরুন' : 'Return to the field'}</button>
        </div>
      </section>
    </div>
  );
};

// --- Rice Doctor Journey (ধানের ডাক্তার যাত্রা) ---

const JourneyCard = ({ journey, onLaunch, copy }: { journey: JourneyState; onLaunch: (game: Exclude<GameTab, 'hub'>) => void; copy: AppCopy }) => {
  const [copied, setCopied] = useState(false);
  const doneCount = completedCount(journey);
  const riceDoctor = isRiceDoctor(journey);
  const next = nextStage(journey);

  const stageIcon: Record<JourneyGameId, React.ReactNode> = {
    scout: <Search className="h-6 w-6" />,
    wizard: <Stethoscope className="h-6 w-6" />,
    doctor: <Wheat className="h-6 w-6" />,
    farmer: <Sprout className="h-6 w-6" />,
  };

  const shareUrl = `${window.location.origin}${withAppBase('/games')}`;

  const copyLink = () => {
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {});
  };

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border-2 border-yellow-400/40 bg-gradient-to-br from-green-900 via-green-900 to-emerald-950 p-6 shadow-xl">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-yellow-400 p-3 text-green-950"><GraduationCap className="h-7 w-7" /></div>
            <div>
              <h2 className="text-2xl font-black text-white">{copy.learningPath}</h2>
              <p className="text-sm font-semibold text-yellow-200">{copy.learningPathSubtitle}</p>
            </div>
          </div>
          <div className="rounded-full border border-yellow-400/40 bg-yellow-400/10 px-4 py-2 text-sm font-black text-yellow-300">{journeyLevel(journey).label} • {copy.progressCount(doneCount, JOURNEY_STAGES.length)} • {totalXP(journey)} XP</div>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-green-950/80">
          <div className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-300 transition-all duration-700" style={{ width: `${(doneCount / JOURNEY_STAGES.length) * 100}%` }} />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {JOURNEY_STAGES.map((stage) => {
            const prog = journey.stages[stage.id];
            const isNext = next?.id === stage.id;
            const localized = copy.stageCopy[stage.id];
            return (
              <div key={stage.id} className={`flex flex-col rounded-2xl border p-4 ${prog.done ? 'border-emerald-400/60 bg-emerald-500/10' : isNext ? 'border-yellow-400 bg-yellow-400/10' : 'border-white/10 bg-green-950/50'}`}>
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-2.5 ${prog.done ? 'bg-emerald-400 text-green-950' : isNext ? 'bg-yellow-400 text-green-950' : 'bg-white/10 text-white/70'}`}>{stageIcon[stage.id]}</div>
                  <span className="text-xs font-black text-white/50">{copy.steps} {localized.step}</span>
                </div>
                <h3 className="mt-3 text-lg font-black text-white">{localized.title}</h3>
                <p className="text-xs font-bold text-yellow-200">{localized.skill} • {localized.short}</p>
                <p className="mt-1 flex-1 text-xs leading-5 text-white/70">{localized.detail}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  {prog.done
                    ? <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-300"><CheckCircle className="h-4 w-4" /> {copy.completedStage(prog.bestScore)}</span>
                    : <span className="text-xs font-bold text-white/50">{isNext ? copy.nextStage : copy.anytime}</span>}
                  <button onClick={() => onLaunch(stage.tab)} className={`rounded-lg px-3 py-2 text-xs font-black transition ${prog.done ? 'border border-emerald-300/40 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30' : 'bg-yellow-400 text-green-950 hover:bg-yellow-300'}`}>
                    {prog.done ? copy.replay : copy.play}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {riceDoctor && (
          <div className="rounded-2xl border-2 border-yellow-400/60 bg-yellow-400/10 p-5 text-center">
            <div className="mx-auto w-fit rounded-full bg-yellow-400 p-3 text-green-950"><Trophy className="h-8 w-8" /></div>
            <h3 className="mt-3 text-xl font-black text-yellow-300">🎓 অভিনন্দন! শেখার যাত্রা সম্পন্ন</h3>
            <p className="mt-1 text-sm text-white/80">গোয়েন্দা, নির্ণয় ও ব্যবস্থাপনা — তিনটি অনুশীলন ধাপ সম্পন্ন। মোট অভিজ্ঞতা: {totalXP(journey)} XP। এটি শুধু এই ব্রাউজারে সংরক্ষিত শেখার অগ্রগতি; কোনো পেশাগত সনদ, অনুমোদন বা বাস্তব রোগ নির্ণয়ের যোগ্যতার প্রমাণ নয়। বাস্তব মাঠে CABI প্রোটোকল ও স্থানীয় DAE/BRRI পরামর্শ অনুসরণ করুন।</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button onClick={() => onLaunch(JOURNEY_STAGES[0].tab)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-black text-green-950 transition hover:bg-yellow-300"><RotateCcw className="h-4 w-4" /> আবার শুরু করুন</button>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-700"><Share2 className="h-4 w-4" /> Facebook-এ গর্ব করে শেয়ার করুন</a>
              <button onClick={copyLink} className="rounded-xl border border-yellow-400/40 bg-yellow-400/10 px-4 py-3 text-sm font-bold text-yellow-200 transition hover:bg-yellow-400/20">{copied ? 'লিংক কপি হয়েছে ✓' : 'লিংক কপি করুন'}</button>
            </div>
          </div>
        )}

        {!riceDoctor && next && (
          <p className="text-center text-xs text-white/60">{copy.recommendation(copy.stageCopy[next.id].title, copy.stageCopy[next.id].skill)}</p>
        )}
      </div>
    </motion.section>
  );
};

const JourneyToast = ({ toast, onNext, onDismiss, language }: { toast: { stageId: JourneyGameId; score: number; next: JourneyStageDef | null }; onNext: (game: Exclude<GameTab, 'hub'>) => void; onDismiss: () => void; language: AppLanguage }) => {
  const stage = JOURNEY_STAGE_MAP[toast.stageId];
  const bn = language === 'bn';
  // Use a narrowed variable for toast.next to help TypeScript infer the type correctly
  const nextStage = toast.next;
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-yellow-400/50 bg-green-900/95 p-4 shadow-2xl backdrop-blur">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-400 p-2 text-green-950"><CheckCircle className="h-5 w-5" /></div>
        <div className="flex-1">
          <p className="text-sm font-black text-white">✅ {bn ? `${stage.short} ধাপ সম্পন্ন` : `${stage.title} complete`}</p>
          <p className="text-xs font-bold text-yellow-200">{bn ? `সেরা স্কোর সংরক্ষিত: ${toast.score} XP • অগ্রগতি গেম হাবে দেখা যাবে` : `Best score saved: ${toast.score} XP • progress is updated in the game hub`}</p>
          {nextStage ? (
            <button onClick={() => onNext(nextStage.tab)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-yellow-400 px-3 py-2 text-xs font-black text-green-950 transition hover:bg-yellow-300">
              {bn ? `পরবর্তী ধাপ: ${nextStage.title}` : `Next: ${nextStage.title}`} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <p className="mt-2 text-xs font-black text-yellow-300">{bn ? '🎓 চারটি ধাপই সম্পন্ন — আপনার শেখার যাত্রা সম্পূর্ণ! গেম হাবে অর্জন দেখুন।' : '🎓 All four learning stages complete! See your achievement in the game hub.'}</p>
          )}
        </div>
        <button onClick={onDismiss} className="rounded-lg p-1 text-white/60 transition hover:text-white" aria-label={bn ? 'বন্ধ করুন' : 'Dismiss'}><X className="h-4 w-4" /></button>
      </div>
    </motion.div>
  );
};

// --- 3D mini-games launcher section on the hub -------------------------------
const GAMES_3D_META: { id: 'snake3d' | 'triangle3d' | 'patch3d'; icon: React.ElementType; emoji: string; journeyStage: JourneyGameId; bn: { title: string; desc: string; tag: string; minutes: string }; en: { title: string; desc: string; tag: string; minutes: string } }[] = [
  {
    id: 'snake3d', icon: Worm, emoji: '🐍🌾', journeyStage: 'scout',
    bn: { title: 'ফিল্ড স্নেক ৩ডি', desc: 'ধানক্ষেতের গ্রিডে ৩ডি সাপ চালিয়ে সুষম দানা ও সেচ সংগ্রহ করুন — রোগাক্ত পাতা এড়িয়ে চলুন।', tag: '৩ডি · মাঠ', minutes: '৩ মিনিট' },
    en: { title: 'Field Snake 3D', desc: 'Steer a 3D snake across the paddy grid — collect grain and irrigation while dodging diseased leaves.', tag: '3D · Field', minutes: '3 min' },
  },
  {
    id: 'triangle3d', icon: Triangle, emoji: '🔺🌱', journeyStage: 'doctor',
    bn: { title: 'রোগের ত্রিভুজ ৩ডি', desc: 'হোস্ট, প্যাথোজেন ও পরিবেশের ৩ডি ত্রিভুজ ঘুরিয়ে দেখুন — কোন দিক ভাঙলে রোগ থামে জানুন।', tag: '৩ডি · রোগতত্ত্ব', minutes: '২ মিনিট' },
    en: { title: 'Disease Triangle 3D', desc: 'Spin the 3D disease triangle and learn which side to break to stop disease.', tag: '3D · Pathology', minutes: '2 min' },
  },
  {
    id: 'patch3d', icon: Puzzle, emoji: '🧩🔧', journeyStage: 'farmer',
    bn: { title: 'ভাঙা অংশ মেলান ৩ডি', desc: 'ভাসমান ভাঙা যন্ত্রাংশ মিলিয়ে ছায়া যন্ত্রে জোড়া লাগান — যন্ত্র চেনার অনুশীলন।', tag: '৩ডি · যন্ত্র', minutes: '২.৫ মিনিট' },
    en: { title: 'Broken Parts 3D', desc: 'Match floating broken pieces to the ghosted implement — practise tool identification.', tag: '3D · Tools', minutes: '2.5 min' },
  },
];

const Games3DSection = ({ onLaunch, journey, language, soundEnabled }: { onLaunch: (game: Exclude<GameTab, 'hub'>) => void; journey: JourneyState; language: AppLanguage; soundEnabled: boolean }) => {
  const { state } = useArcade();
  const bn = language === 'bn';
  const next = nextStage(journey);

  // Step label shown on each game card so learners see which journey step it reinforces.
  const stepLabel: Record<JourneyGameId, { bn: string; en: string }> = {
    scout: { bn: 'ধাপ ১ · গোয়েন্দা', en: 'Step 1 · Scout' },
    wizard: { bn: 'ধাপ ২ · ফসল নির্ণয়', en: 'Step 2 · Crop diagnosis' },
    doctor: { bn: 'ধাপ ৩ · ধানের নির্ণয়', en: 'Step 3 · Rice diagnosis' },
    farmer: { bn: 'ধাপ ৪ · ব্যবস্থাপনা', en: 'Step 4 · Manage' },
  };

  // Show the game matching the learner's next journey step first.
  const ordered = [...GAMES_3D_META].sort((a, b) => {
    const aIsNext = next?.id === a.journeyStage ? 0 : 1;
    const bIsNext = next?.id === b.journeyStage ? 0 : 1;
    return aIsNext - bIsNext;
  });

  return (
    <section aria-labelledby="games3d-title" className="rounded-3xl border border-cyan-400/25 bg-green-950/55 p-4 shadow-lg sm:p-5">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-cyan-400/15 p-2 text-cyan-300"><Box className="h-5 w-5" /></span>
          <div>
            <h2 id="games3d-title" className="text-lg font-black text-white sm:text-xl">{bn ? '৩ডি মিনি-গেম · শেখার পথের সঙ্গে' : '3D mini-games · With your learning path'}</h2>
            <p className="text-xs leading-5 text-white/55">{bn ? 'প্রতি ৩ডি গেম একটি শেখার ধাপকে দৃঢ় করে। আপনার পরের ধাপের গেমটি আগে দেখানো হয়েছে।' : 'Each 3D game reinforces a learning step. The game for your next step is shown first.'}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ordered.map((game) => {
          const meta = bn ? game.bn : game.en;
          const best = state.bestScores[game.id];
          const played = state.playedGames.includes(game.id);
          const isRecommended = next?.id === game.journeyStage;
          const stage = stepLabel[game.journeyStage];
          const stageText = bn ? stage.bn : stage.en;
          return (
            <motion.button key={game.id} type="button" whileTap={{ scale: 0.98 }}
              onClick={() => { playSound('click', soundEnabled); onLaunch(game.id); }}
              className={`group flex min-h-36 flex-col rounded-2xl border p-4 text-left transition ${isRecommended ? 'border-cyan-300/70 bg-gradient-to-br from-green-800/95 to-cyan-900/60 shadow-lg hover:-translate-y-1' : 'border-cyan-400/20 bg-gradient-to-br from-green-800/90 to-green-900/90 hover:border-cyan-300/70 hover:shadow-lg'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300`}
              aria-label={`${bn ? 'খেলুন' : 'Play'}: ${meta.title}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{game.emoji}</span>
                {isRecommended && <span className="rounded-full border border-yellow-400 bg-yellow-400/15 px-2 py-0.5 text-[10px] font-black text-yellow-200">{bn ? 'পরের ধাপ' : 'Next step'}</span>}
                <ChevronRight className="h-5 w-5 text-cyan-400/60 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <game.icon className="h-4 w-4 shrink-0 text-cyan-300" />
                <h3 className="text-sm font-black text-white">{meta.title}</h3>
              </div>
              <p className="mt-1 flex-1 text-xs leading-5 text-white/60">{meta.desc}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className={`rounded-full px-2 py-1 text-xs font-bold ${isRecommended ? 'border-yellow-400/40 bg-yellow-400/15 text-yellow-200' : 'border-cyan-300/20 bg-cyan-300/10 text-cyan-200'}`}>
                  {stageText} · {meta.tag}
                </span>
                <span className="rounded-full bg-black/25 px-2 py-1 text-white/65">⏱ {meta.minutes}</span>
                {played && <span className="text-yellow-300">{bn ? 'সেরা' : 'Best'}: {best ?? 0}</span>}
                {!played && <span className="text-emerald-300/80">{bn ? 'নতুন · খেলুন' : 'New · play'}</span>}
              </div>
              {isRecommended && (
                <p className="mt-2 text-[10px] font-bold text-yellow-200/90 leading-4">
                  {bn ? `শেখার পথ: ${stage.bn}` : `Learning path: ${stage.en}`}
                </p>
              )}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

const BrowserLearningTools = ({ language }: { language: AppLanguage }) => (
  <section aria-label={language === 'bn' ? 'ব্রাউজার শেখার সুবিধা' : 'Browser learning tools'} className="rounded-2xl border border-white/10 bg-green-900/45 p-4">
    <div className="flex flex-wrap items-start gap-3">
      <span className="rounded-xl bg-cyan-300/10 p-2 text-cyan-200"><Languages className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-black text-white">{language === 'bn' ? 'ব্রাউজার থেকেই শুনুন ও অনুবাদ করুন' : 'Listen and translate with your browser'}</h2>
        <p className="mt-1 text-xs leading-5 text-white/65">{language === 'bn'
          ? 'পড়ে শোনানো আপনার ডিভাইসের SpeechSynthesis ব্যবহার করে। বাংলা ও ইংরেজি বদলাতে উপরের ভাষা বোতাম ব্যবহার করুন; অন্য ভাষার জন্য ব্রাউজার মেনু থেকে Translate নির্বাচন করুন।'
          : 'Read aloud uses your device browser SpeechSynthesis. Use the language button above for Bangla or English; for other languages choose Translate from your browser menu.'}</p>
        <p className="mt-1 text-[11px] text-emerald-200/75">{language === 'bn'
          ? 'Agri Wisdom কোনো অনুবাদ সার্ভারে আপনার পড়ার লেখা পাঠায় না।'
          : 'Agri Wisdom does not send page text to a translation service.'}</p>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full border border-yellow-300/20 bg-yellow-300/10 px-2.5 py-1 text-[10px] font-bold text-yellow-100"><Volume2 className="h-3 w-3" /> {language === 'bn' ? 'ডিভাইসের ভয়েস' : 'Device voice'}</span>
    </div>
  </section>
);

const GameHub = ({ onLaunch, journey, profile, copy, language, diagnosisSession, onRestartSession, soundEnabled, onUnlockAchievement, onShareResult }: { onLaunch: (game: Exclude<GameTab, 'hub'>) => void; journey: JourneyState; profile: UserProfile | null; copy: AppCopy; language: AppLanguage; diagnosisSession: GameState | null; onRestartSession: () => void; soundEnabled: boolean; onUnlockAchievement: (id: string) => void; onShareResult: (game: ArcadeGameId, score: number) => void }) => {
  const doneCount = completedCount(journey);
  const next = nextStage(journey);
  const level = journeyLevel(journey);

  return (
    <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-5xl space-y-5 py-2">
      <div className="grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
        <div className="rounded-[2rem] border border-white/25 bg-slate-950/40 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-yellow-200"><GraduationCap className="h-4 w-4" /> {copy.homeEyebrow}</div>
          <h1 className="max-w-2xl text-3xl font-black leading-tight text-white sm:text-4xl">{profile ? copy.homeTitleNamed(profile.name) : copy.homeTitle}</h1>
          {profile && (
            <div className="mt-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-left shadow-lg backdrop-blur-md">
              <p className="text-sm font-black text-yellow-200">{language === 'bn' ? `স্বাগতম, ${profile.name}! আজকের মিশন আপনার জন্য প্রস্তুত।` : `Welcome, ${profile.name}! Today’s mission is ready for you.`}</p>
              <p className="mt-1 text-xs leading-5 text-white/75">{language === 'bn' ? `আপনি ${copy.roleLabels[profile.role]} হিসেবে শিখছেন। আপনার পরের অনুশীলনটি হবে ${next ? copy.stageCopy[next.id].title : copy.completedPath}।` : `You are learning as a ${copy.roleLabels[profile.role]}. Your next practice is ${next ? copy.stageCopy[next.id].title : copy.completedPath}.`}</p>
            </div>
          )}
          <p className="mt-3 max-w-2xl text-sm leading-7 text-green-100/80 sm:text-base">{copy.homeDescription}</p>
          {next && (
            <button onClick={() => onLaunch(next.tab)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-black text-green-950 shadow-lg transition hover:bg-yellow-300 active:scale-95">
              {doneCount === 0 ? copy.startFirst : copy.nextStep(copy.stageCopy[next.id].short)} <ArrowRight className="h-5 w-5" />
            </button>
          )}
          {!next && <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400/15 px-4 py-3 text-sm font-black text-emerald-200"><Trophy className="h-5 w-5" /> {copy.completedPath}</div>}
        </div>

        <div className="rounded-[2rem] border border-white/20 bg-slate-950/35 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-yellow-300">{copy.progress}</p>
              <p className="mt-2 text-4xl font-black text-white">{doneCount}<span className="text-xl text-white/45"> / {JOURNEY_STAGES.length} {copy.steps}</span></p>
            </div>
            <div className="rounded-2xl bg-yellow-400/15 p-3 text-yellow-300"><Target className="h-7 w-7" /></div>
          </div>
          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-green-950/80"><div className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-300 transition-all duration-700" style={{ width: `${(doneCount / JOURNEY_STAGES.length) * 100}%` }} /></div>
          <p className="mt-4 text-sm leading-6 text-white/65">{copy.xpStored(totalXP(journey))}</p>
          <p className="mt-1 text-xs font-bold text-yellow-300/90">{level.label} — {level.description}</p>
        </div>
      </div>

      {diagnosisSession && (
        <div className="flex flex-col gap-4 rounded-3xl border border-emerald-400/40 bg-emerald-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="shrink-0 rounded-2xl bg-emerald-400/20 p-3 text-emerald-300"><Microscope className="h-6 w-6" /></div>
            <div className="min-w-0">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-300">
                {language === 'bn' ? 'চলমান সিমুলেশন সেশন' : 'Ongoing simulation session'}
              </p>
              <p className="mt-1 text-sm font-black text-white">
                {copy.diagnosis} — {DIAGNOSIS_PHASE_LABELS[diagnosisSession.phase][language === 'bn' ? 'bn' : 'en']}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-white/65">
                {language === 'bn' ? 'স্কোর' : 'Score'} {diagnosisSession.score} · {DIFFICULTY_SETTINGS[diagnosisSession.difficulty].label} · {diagnosisSession.findings.length} {language === 'bn' ? 'টি প্রমাণ' : 'evidence items'} · {language === 'bn' ? 'হিন্ট' : 'Hints'} {diagnosisSession.hintsUsed}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={onRestartSession}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white/80 transition hover:bg-white/10"
            >
              {language === 'bn' ? 'নতুন করে শুরু' : 'Start over'}
            </button>
            <button
              type="button"
              onClick={() => onLaunch('diagnosis')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-yellow-400 px-4 py-2.5 text-xs font-black text-green-950 transition hover:bg-yellow-300"
            >
              {language === 'bn' ? 'চালিয়ে যান' : 'Continue'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <UnifiedJourney journey={journey} language={language} onLaunch={onLaunch} />
      <Arcade soundEnabled={soundEnabled} playSound={playSound} onUnlockAchievement={onUnlockAchievement} onShareResult={onShareResult} hideCatalog />

      <CommunityReviews language={language} />

      <BrowserLearningTools language={language} />

      <section aria-labelledby="companion-apps-title" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-yellow-300">
              {language === 'bn' ? 'আরও কৃষি শেখার টুলস' : 'MORE AGRICULTURE LEARNING TOOLS'}
            </p>
            <h2 id="companion-apps-title" className="mt-1 text-xl font-black text-white sm:text-2xl">
              {language === 'bn' ? 'গাইড, রোগনির্ণয় ও ব্যবহারিক সহায়ক অ্যাপ' : 'Guides, diagnosis and practical companion apps'}
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-white/60">
              {language === 'bn'
                ? 'Agri Wisdom-এর অন্যান্য প্রকাশিত অ্যাপ সরাসরি খুলুন। প্রতিটি কার্ডে সংশ্লিষ্ট অ্যাপের সামাজিক শেয়ার প্রিভিউ ছবি দেখানো হয়েছে।'
                : 'Open the other published tools in the Agri Wisdom ecosystem. Each card displays that app’s own social-sharing preview image.'}
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {([
            {
              name: language === 'bn' ? 'উদ্ভিদ রোগনির্ণয় ফিল্ড গাইড' : 'Diagnostic Field Guide',
              kind: language === 'bn' ? 'বাংলা অফলাইন ই-বুক ও মাঠ ওয়ার্কবেঞ্চ' : 'Bangla offline handbook and field workbench',
              description: language === 'bn'
                ? 'CABI Plantwise-এর ৯ অধ্যায়, ২৬৫টি ছবি, লক্ষণ-কারণ অনুসন্ধান, মাঠ যাচাই ও কেস নোট।'
                : 'Nine CABI Plantwise chapters, 265 images, symptom-cause exploration, field checks and case notes.',
              href: 'https://moniruzjaman.github.io/diagnostic-field-guide/',
              image: 'https://moniruzjaman.github.io/diagnostic-field-guide/og-image.jpg?v=5',
              alt: 'Diagnostic Field Guide Bangla edition Open Graph preview',
              action: language === 'bn' ? 'ফিল্ড গাইড খুলুন' : 'Open field guide',
            },
            {
              name: language === 'bn' ? 'উদ্ভিদ গোয়েন্দা' : 'Plant Detective · CABI',
              kind: language === 'bn' ? 'CABI ৫-ধাপ রোগনির্ণয় প্রশিক্ষণ' : 'CABI five-step diagnosis trainer',
              description: language === 'bn'
                ? 'গাইড, ইন্টারেক্টিভ গেম, ফসল সমস্যা শনাক্তকরণ ও IPM সিদ্ধান্ত অনুশীলন।'
                : 'Learn through guided lessons, interactive games, crop-problem identification and IPM decisions.',
              href: 'https://cabi-diagnosis.vercel.app/',
              image: 'https://cabi-diagnosis.vercel.app/og-share.png',
              alt: 'Plant Detective CABI diagnosis app Open Graph preview',
              action: language === 'bn' ? 'উদ্ভিদ গোয়েন্দা খুলুন' : 'Open Plant Detective',
            },
            {
              name: language === 'bn' ? 'পেস্টিসাইডনেক্সট' : 'PesticideNext · AgriChem',
              kind: language === 'bn' ? 'DAE নিবন্ধিত বালাইনাশক ও MoA' : 'DAE pesticide reference and MoA',
              description: language === 'bn'
                ? 'বালাইনাশক অনুসন্ধান, MoA রোটেশন, মাত্রা ক্যালকুলেটর, PPE ও নিরাপত্তা নির্দেশনা।'
                : 'Search registered products, plan MoA rotation, calculate label doses and review PPE guidance.',
              href: 'https://agrichem-guide.vercel.app/?from=share',
              image: 'https://agrichem-guide.vercel.app/og-image.png?v=20261223',
              alt: 'PesticideNext AgriChem Open Graph preview',
              action: language === 'bn' ? 'পেস্টিসাইডনেক্সট খুলুন' : 'Open PesticideNext',
            },
            {
              name: language === 'bn' ? 'উদ্ভাবক ও সহযোগী অ্যাপ' : 'Innovator & Companion Apps',
              kind: language === 'bn' ? 'প্রকল্প, প্রকাশনা ও কৃষি উদ্ভাবন' : 'Projects, publications and agri-innovation',
              description: language === 'bn'
                ? 'কৃষি সম্প্রসারণ, ডিজিটাল কৃষি, ওপেন-সোর্স প্রকল্প ও প্রকাশিত কাজের সংগ্রহ।'
                : 'A showcase of agricultural extension, digital agriculture, open-source projects and published work.',
              href: 'https://moniruzjaman.github.io/portfolio/',
              image: 'https://moniruzjaman.github.io/portfolio/portrait.jpg',
              alt: 'Agri Wisdom innovator and companion apps portfolio preview',
              action: language === 'bn' ? 'পোর্টফোলিও দেখুন' : 'View portfolio',
            },
          ]).map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group overflow-hidden rounded-2xl border border-emerald-300/20 bg-green-900/55 shadow-lg transition hover:-translate-y-1 hover:border-yellow-300/50 hover:bg-green-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
              aria-label={item.name}
            >
              <div className="aspect-[1200/630] overflow-hidden bg-green-950">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={1200}
                  height={630}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]"
                />
              </div>
              <div className="space-y-2 p-4">
                <p className="text-[10px] font-black uppercase tracking-[0.12em] text-yellow-300">{item.kind}</p>
                <h3 className="text-base font-black leading-snug text-white">{item.name}</h3>
                <p className="min-h-[4.5rem] text-xs leading-6 text-white/65">{item.description}</p>
                <span className="inline-flex items-center gap-2 pt-1 text-xs font-black text-yellow-200 group-hover:text-yellow-100">
                  {item.action} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-green-300/20 bg-green-900/45 p-4 text-sm text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <span><b className="text-yellow-200">{copy.simpleRule.split(':')[0]}:</b>{copy.simpleRule.split(':').slice(1).join(':')}</span>
        <span className="text-xs text-white/45">{copy.fieldNote}</span>
      </div>
    </motion.section>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(() => getAppRelativePath(window.location.pathname) === '/' || getAppRelativePath(window.location.pathname) === '/index.html');
  const [activeGame, setActiveGame] = useState<GameTab>(() => getGameFromPath(window.location.pathname));
  const [profile, setProfile] = useState<UserProfile | null>(() => loadProfile());
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [profilePrompted, setProfilePrompted] = useState(false);
  const [readAloudEnabled, setReadAloudEnabled] = useState(() => loadProfile()?.readAloud ?? loadLearningSettings().readAloudEnabled);
  const [language, setLanguage] = useState<AppLanguage>(() => loadLanguage());
  const copy = getCopy(language);
  // Immersive mode for the 3D mini-games: while a round is running the app
  // hides its own header/footer bars (and floating chrome) to leave the full
  // viewport to the game; bars return on pause/result/menu screens.
  const [immersive3D, setImmersive3D] = useState(false);
  const isGameView = activeGame !== 'hub';
  const [showHomeDrawer, setShowHomeDrawer] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const homeDrawerRef = useRef<HTMLElement | null>(null);
  const homeDrawerTriggerRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => initializeGameSync(), []);

  useEffect(() => {
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPromptEvent(event as BeforeInstallPromptEvent);
    };
    const clearInstallPrompt = () => setInstallPromptEvent(null);
    window.addEventListener('beforeinstallprompt', captureInstallPrompt);
    window.addEventListener('appinstalled', clearInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt);
      window.removeEventListener('appinstalled', clearInstallPrompt);
    };
  }, []);

  useEffect(() => {
    if (!showHomeDrawer) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const drawer = homeDrawerRef.current;
    const focusable = () => Array.from(drawer?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []);
    focusable()[0]?.focus();
    const manageDrawerKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowHomeDrawer(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', manageDrawerKeys);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', manageDrawerKeys);
      homeDrawerTriggerRef.current?.focus();
    };
  }, [showHomeDrawer]);

  useEffect(() => {
    document.documentElement.lang = language === 'bn' ? 'bn-BD' : 'en';
  }, [language]);

  useEffect(() => {
    document.body.classList.toggle('immersive-3d', immersive3D);
    return () => document.body.classList.remove('immersive-3d');
  }, [immersive3D]);

  useEffect(() => {
    document.body.classList.toggle('game-route-active', isGameView);
    return () => document.body.classList.remove('game-route-active');
  }, [isGameView]);

  const navigateToGame = useCallback((game: GameTab) => {
    const nextPath = withAppBase(game === 'hub' ? '/games' : GAME_ROUTES[game]);
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath);
    setImmersive3D(false);
    setActiveGame(game);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncRoute = () => setActiveGame(getGameFromPath(window.location.pathname));
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  useEffect(() => {
    const titles: Record<GameTab, string> = {
      hub: 'কৃষি শেখার গেম হাব | Agri Wisdom',
      diagnosis: 'ধানের ডাক্তার সিমুলেশন | Agri Wisdom',
      farmer: 'স্মার্ট কৃষক ৩.০ | Agri Wisdom',
      anything: 'ধানের মাঠ গোয়েন্দা | Agri Wisdom',
    snake3d: 'ফিল্ড স্নেক ৩ডি | Agri Wisdom',
      triangle3d: 'রোগের ত্রিভুজ ৩ডি | Agri Wisdom',
      patch3d: 'ভাঙ্গা অংশ মেলান ৩ডি | Agri Wisdom',
      wizard: 'ফসল ডাক্তার উইজার্ড | Agri Wisdom'
    };
    document.title = titles[activeGame];
  }, [activeGame]);

  useEffect(() => {
    if (!showSplash && !profile && !profilePrompted) {
      setProfilePrompted(true);
      setShowProfileDialog(true);
    }
  }, [profile, profilePrompted, showSplash]);

  // Restore a validated in-progress diagnosis session (or start fresh).
  const [gameState, setGameState] = useState<GameState>(() => loadDiagnosisSession() ?? {
    phase: 'intro',
    score: 0,
    findings: [],
    unlockedAchievements: [],
    difficulty: 'easy',
    hintsUsed: 0
  });
  const [soundEnabled, setSoundEnabled] = useState(() => loadLearningSettings().soundEnabled);
  const [reducedMotion, setReducedMotion] = useState(() => loadLearningSettings().reducedMotion);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('user-reduced-motion', reducedMotion);
    saveLearningSettings({ soundEnabled, reducedMotion, readAloudEnabled });
    return () => document.body.classList.remove('user-reduced-motion');
  }, [reducedMotion, soundEnabled, readAloudEnabled]);
  const [showAchievement, setShowAchievement] = useState<Achievement | null>(null);
  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState<RatingData | null>(null);
  // Which game the rating modal was opened for (score display + context).
  const [ratingTarget, setRatingTarget] = useState<{ score: number; scoreUnit: string; gameTitle: string; gameId: string } | null>(null);
  const [journey, setJourney] = useState<JourneyState>(loadJourney);
  const [journeyToast, setJourneyToast] = useState<{ stageId: JourneyGameId; score: number; next: JourneyStageDef | null } | null>(null);
  const journeyRef = useRef<JourneyState>(journey);
  // Remount counter for the 3D games after a GameErrorBoundary retry. Render
  // errors are recovered by remounting; chunk-load failures are recovered by
  // the boundary itself reloading the page (a browser caches a failed module
  // fetch for the life of the tab, so only a reload genuinely re-attempts it).
  // Per-game counters so retrying one game does not reset the other two.
  const [game3dRetry, setGame3dRetry] = useState({ snake3d: 0, triangle3d: 0, patch3d: 0 });
  const [wizardRetry, setWizardRetry] = useState(0);
  const retry3DGame = useCallback((tab: 'snake3d' | 'triangle3d' | 'patch3d') => {
    setGame3dRetry((prev) => ({ ...prev, [tab]: prev[tab] + 1 }));
  }, []);

  useEffect(() => { journeyRef.current = journey; }, [journey]);

  // Mirror the diagnosis session to localStorage; intro/summary clear it.
  useEffect(() => { saveDiagnosisSession(gameState); }, [gameState]);

  /** Record only an explicitly passed learning stage; progress is local, not a credential. */
  const completeStage = useCallback((id: JourneyGameId, score: number, passed: boolean) => {
    if (!passed) return;
    const wasDone = journeyRef.current.stages[id]?.done ?? false;
    const updated = recordStage(id, score, passed);
    journeyRef.current = updated;
    setJourney(updated);
    // Wizard progress is local until the deployed sync schema accepts the new stage id.
    if (id !== 'wizard') queueJourneyProgress({ stage_id: id, done: updated.stages[id].done, best_score: updated.stages[id].bestScore, plays: updated.stages[id].plays, last_at: updated.stages[id].lastAt });
    if (!wasDone) setJourneyToast({ stageId: id, score: updated.stages[id].bestScore, next: nextStage(updated) });
  }, []);

  // Accept completion only from the exact same-origin iframe that owns that game.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const d = e.data as {
        type?: unknown; version?: unknown; game?: unknown; score?: unknown;
        passed?: unknown; correct?: unknown; correctAnswers?: unknown;
      } | null;
      if (!d || d.type !== 'krishi-journey' || d.version !== 1) return;
      if (d.game !== 'scout' && d.game !== 'farmer') return;
      const selector = d.game === 'scout'
        ? 'iframe[data-game-frame="scout"]'
        : 'iframe[data-game-frame="farmer"]';
      const frame = document.querySelector<HTMLIFrameElement>(selector);
      if (!frame || e.source !== frame.contentWindow || d.passed !== true) return;
      if (d.game === 'scout' && d.correct !== true) return;
      if (d.game === 'farmer' && (!Number.isInteger(d.correctAnswers) || Number(d.correctAnswers) < 1)) return;
      if (typeof d.score !== 'number' || !Number.isInteger(d.score) || d.score < 0 || d.score > 1000) return;
      completeStage(d.game, Math.min(100, d.score), true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [completeStage]);

  // The React diagnosis simulation records a completed summary as a passed practice stage.
  useEffect(() => {
    if (gameState.phase === 'summary') completeStage('doctor', Math.round((gameState.score / (100 * DIFFICULTY_SETTINGS[gameState.difficulty].multiplier)) * 100), true);
  }, [gameState.phase, gameState.score, completeStage]);

  useEffect(() => {
    if (!journeyToast) return;
    const t = window.setTimeout(() => setJourneyToast(null), 15000);
    return () => window.clearTimeout(t);
  }, [journeyToast]);

  useEffect(() => {
    if (showSplash || showProfileDialog || !readAloudEnabled) return;
    const text = activeGame === 'hub'
      ? copy.homeDescription
      : activeGame === 'farmer'
        ? 'স্মার্ট কৃষক তিন পয়েন্ট শূন্য। পরিস্থিতি পড়ুন, সিদ্ধান্ত নিন এবং ফলাফল থেকে শিখুন।'
        : activeGame === 'anything'
          ? 'ধানের মাঠ গোয়েন্দা। লক্ষণ দেখুন, বর্ণনা পড়ুন ও শুনুন, তারপর সবচেয়ে সম্ভাব্য সমস্যা শনাক্ত করুন।'
          : activeGame === 'wizard'
            ? 'ফসল ডাক্তার উইজার্ড। মাঠ-নোট পড়ে লক্ষণ, অংশ, বিস্তার মিলিয়ে সম্ভাব্য কারণ বাছুন।'
            : gameState.phase === 'intro'
            ? 'ধানের ডাক্তার সিমুলেশন। পাঁচটি ধাপে পর্যবেক্ষণ, নির্ণয়, পরিমাপ, ঝুঁকি বিশ্লেষণ এবং আইপিএম সিদ্ধান্ত অনুশীলন করুন।'
            : '';
    if (!text) return;
    const timer = window.setTimeout(() => speakDevice(text, language === 'bn' ? 'bn-BD' : 'en-US'), 450);
    return () => {
      window.clearTimeout(timer);
      stopDeviceSpeech();
    };
  }, [activeGame, copy, gameState.phase, language, readAloudEnabled, showProfileDialog, showSplash]);

  useEffect(() => () => stopDeviceSpeech(), []);

  const handleInstallApp = useCallback(async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;
    if (choice.outcome === 'accepted') setInstallPromptEvent(null);
  }, [installPromptEvent]);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleProfileSave = useCallback((nextProfile: UserProfile) => {
    saveProfile(nextProfile);
    setProfile(nextProfile);
    setReadAloudEnabled(nextProfile.readAloud);
    setShowProfileDialog(false);
  }, []);

  const shareArcadeResult = useCallback(async (game: ShareableResultGame, score: number, maxScore?: number) => {
    const info = SHAREABLE_RESULT_INFO[game];
    const bn = language === 'bn';
    const title = `${info.title[bn ? 0 : 1]} | Agri Wisdom`;
    const url = `${window.location.origin}${withAppBase('/games/' + info.slug)}`;
    const scoreLabel = typeof maxScore === 'number' && maxScore > 0
      ? `${score}/${maxScore} (${Math.round((score / maxScore) * 100)}%)`
      : String(score);
    const text = bn
      ? `আমি Agri Wisdom-এর ${info.title[0]} খেলেছি। আমার স্কোর: ${scoreLabel}। আপনিও খেলুন: ${url}`
      : `I played ${info.title[1]} on Agri Wisdom. My score: ${scoreLabel}. Play it too: ${url}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(text);
      window.alert(bn ? 'ফলাফলসহ শেয়ার লেখা কপি হয়েছে।' : 'Result and game link copied.');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(text);
        window.alert(bn ? 'ফলাফলসহ শেয়ার লেখা কপি হয়েছে।' : 'Result and game link copied.');
      } catch {
        window.prompt(bn ? 'ফলাফলসহ শেয়ার লেখা কপি করুন:' : 'Copy result and game link:', text);
      }
    }
  }, [language]);

  const shareGameResult = useCallback(async (state: GameState) => {
    const title = 'ধানের ডাক্তার — খেলার ফলাফল';
    const skills = [
      ['মাঠ পর্যবেক্ষণ', 'perfect_scout'], ['রোগ নির্ণয়', 'sharp_eye'],
      ['ক্ষতি পরিমাপ', 'master_surveyor'], ['ঝুঁকি বিশ্লেষণ', 'risk_analyst'],
      ['IPM সিদ্ধান্ত', 'ipm_strategist'],
    ] as const;
    const demonstrated = skills.filter(([, id]) => state.unlockedAchievements.includes(id)).map(([label]) => label);
    const skillText = demonstrated.length ? demonstrated.join(' • ') : 'আরও অনুশীলনের সুযোগ আছে';
    const maxScore = 100 * DIFFICULTY_SETTINGS[state.difficulty].multiplier;
    const text = `আমি Agri Wisdom-এর ধানের ডাক্তার সিমুলেশন সম্পন্ন করেছি। স্কোর: ${state.score}/${maxScore}। এই খেলায় দেখানো দক্ষতা: ${skillText}। আপনিও খেলুন: ${window.location.origin}${withAppBase('/games/dhaner-daktar')}`;
    const url = `${window.location.origin}${withAppBase('/games/dhaner-daktar')}`;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200; canvas.height = 630;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
      gradient.addColorStop(0, '#052e22'); gradient.addColorStop(1, '#14532d');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 630);
      ctx.fillStyle = '#facc15'; ctx.fillRect(64, 64, 10, 500);
      ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('AGRI WISDOM • GAME RESULT', 108, 112);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 58px sans-serif'; ctx.fillText('ধানের ডাক্তার', 108, 202);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('সিমুলেশন সম্পন্ন', 108, 250);
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 112px sans-serif'; ctx.fillText(String(state.score), 108, 405);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(`/ ${maxScore}`, 310, 405);
      ctx.fillStyle = '#d1fae5'; ctx.font = '26px sans-serif'; ctx.fillText('স্কোর', 110, 450);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 27px sans-serif'; ctx.fillText('এই খেলায় প্রদর্শিত দক্ষতা', 600, 330);
      ctx.font = '24px sans-serif';
      skills.forEach(([label, id], index) => {
        const y = 380 + index * 43;
        const earned = state.unlockedAchievements.includes(id);
        ctx.fillStyle = earned ? '#86efac' : '#94a3b8';
        ctx.fillText(`${earned ? '✓' : '○'}  ${label}`, 600, y);
      });
      ctx.fillStyle = '#bbf7d0'; ctx.font = '22px sans-serif'; ctx.fillText('খেলুন • শিখুন • মাঠে যাচাই করুন', 108, 555);
      ctx.fillStyle = '#ffffff'; ctx.font = '20px sans-serif'; ctx.fillText('moniruzjaman.github.io/diagnosis_game', 108, 588);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Image export failed')), 'image/png'));
      const file = new File([blob], 'agri-wisdom-game-result.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ title, text, url, files: [file] });
        return;
      }
      const imageUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = imageUrl; link.download = 'agri-wisdom-game-result.png'; link.click();
      window.setTimeout(() => URL.revokeObjectURL(imageUrl), 1500);
      if (navigator.share) await navigator.share({ title, text, url });
      else {
        await navigator.clipboard.writeText(text);
        window.alert(language === 'bn' ? 'ফলাফলের ছবি ডাউনলোড হয়েছে এবং শেয়ার লেখা কপি হয়েছে।' : 'Result image downloaded and share text copied.');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(text); window.alert(language === 'bn' ? 'শেয়ার লেখা কপি হয়েছে।' : 'Share text copied.'); }
      catch { window.prompt(language === 'bn' ? 'শেয়ার লেখা কপি করুন:' : 'Copy share text:', text); }
    }
  }, [language]);

  // Share a finished 3D mini-game round: a 1200×630 result card image plus
  // the game's own deep link, so the shared link previews that game.
  const share3DResult = useCallback(async (tab: 'snake3d' | 'triangle3d' | 'patch3d', score: number) => {
    const bn = language === 'bn';
    const info = getGameShareInfo(tab, language);
    const gameName = bn
      ? { snake3d: 'ফিল্ড স্নেক ৩ডি', triangle3d: 'রোগের ত্রিভুজ ৩ডি', patch3d: 'ভাঙা অংশ মেলান ৩ডি' }[tab]
      : { snake3d: 'Field Snake 3D', triangle3d: 'Disease Triangle 3D', patch3d: 'Broken Parts Match 3D' }[tab];
    const text = bn
      ? `আমি Agri Wisdom-এর ${gameName} খেলেছি — স্কোর ${score} পয়েন্ট। আপনিও খেলুন: ${info.url}`
      : `I played ${gameName} on Agri Wisdom — score ${score} points. Play it too: ${info.url}`;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200; canvas.height = 630;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
      gradient.addColorStop(0, '#052e22'); gradient.addColorStop(1, '#14532d');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 630);
      ctx.fillStyle = '#facc15'; ctx.fillRect(64, 64, 10, 500);
      ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 30px sans-serif'; ctx.fillText('AGRI WISDOM • GAME RESULT', 108, 112);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 58px sans-serif'; ctx.fillText(gameName, 108, 202);
      ctx.fillStyle = '#fde68a'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(bn ? '৩ডি গেম সম্পন্ন' : '3D round complete', 108, 250);
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 112px sans-serif'; ctx.fillText(String(score), 108, 405);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px sans-serif'; ctx.fillText(bn ? 'পয়েন্ট' : 'points', 330, 405);
      ctx.fillStyle = '#d1fae5'; ctx.font = '26px sans-serif'; ctx.fillText(bn ? 'স্কোর' : 'Score', 110, 450);
      ctx.fillStyle = '#bbf7d0'; ctx.font = '22px sans-serif'; ctx.fillText(bn ? 'খেলুন • শিখুন • মাঠে যাচাই করুন' : 'Play • Learn • Verify in the field', 108, 555);
      ctx.fillStyle = '#ffffff'; ctx.font = '20px sans-serif'; ctx.fillText('moniruzjaman.github.io/diagnosis_game', 108, 588);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Image export failed')), 'image/png'));
      const file = new File([blob], `agri-wisdom-${tab}-result.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ title: info.title, text, url: info.url, files: [file] });
        return;
      }
      const imageUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = imageUrl; link.download = `agri-wisdom-${tab}-result.png`; link.click();
      window.setTimeout(() => URL.revokeObjectURL(imageUrl), 1500);
      if (navigator.share) await navigator.share({ title: info.title, text, url: info.url });
      else {
        await navigator.clipboard.writeText(text);
        window.alert(bn ? 'ফলাফলের ছবি ডাউনলোড হয়েছে এবং শেয়ার লেখা কপি হয়েছে।' : 'Result image downloaded and share text copied.');
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(text); window.alert(bn ? 'শেয়ার লেখা কপি হয়েছে।' : 'Share text copied.'); }
      catch { window.prompt(bn ? 'শেয়ার লেখা কপি করুন:' : 'Copy share text:', text); }
    }
  }, [language]);

  const handleShare = useCallback(async () => {
    // Share the game the player is currently in, so the shared deep link
    // carries that game's own social preview instead of the hub's.
    const info = getGameShareInfo(activeGame, language);
    const shareData = {
      title: info.title,
      text: info.text,
      url: info.url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(shareData.url);
      window.alert(language === 'bn' ? 'লিংক কপি হয়েছে। এখন শেয়ার করতে পারবেন।' : 'Link copied. You can share it now.');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(shareData.url);
        window.alert(language === 'bn' ? 'লিংক কপি হয়েছে।' : 'Link copied.');
      } catch {
        window.prompt(language === 'bn' ? 'এই লিংকটি কপি করুন:' : 'Copy this link:', shareData.url);
      }
    }
  }, [activeGame, language]);

  const setReadAloudPreference = useCallback((enabled: boolean) => {
    setReadAloudEnabled(enabled);
    if (profile) {
      const nextProfile = { ...profile, readAloud: enabled };
      saveProfile(nextProfile);
      setProfile(nextProfile);
    }
    if (enabled) {
      speakDevice(
        language === 'bn'
          ? 'ডিভাইসের পড়ে শোনানোর সুবিধা চালু হয়েছে। এখন থেকে গুরুত্বপূর্ণ নির্দেশনা নিজে থেকেই শোনা যাবে।'
          : 'Browser read aloud is now on. Important guidance will be spoken automatically.',
        language === 'bn' ? 'bn-BD' : 'en-US',
      );
    } else stopDeviceSpeech();
  }, [language, profile]);

  const toggleReadAloud = useCallback(() => {
    setReadAloudPreference(!readAloudEnabled);
  }, [readAloudEnabled, setReadAloudPreference]);

  const clearLearningProgress = useCallback(() => {
    resetArcadeProgress();
    resetJourney();
    try { ['krishi-journey-v1', 'krishi-journey-v2', 'krishi-diagnosis-session-v1', 'krishi-scout-session-v1', 'sf3_active_session_v1', 'krishi-game-sync-queue-v1'].forEach((key) => localStorage.removeItem(key)); } catch { /* best effort */ }
    const emptyJourney = loadJourney();
    journeyRef.current = emptyJourney;
    setJourney(emptyJourney);
    setGameState({ phase: 'intro', score: 0, findings: [], unlockedAchievements: [], difficulty: 'easy', hintsUsed: 0 });
    setShowSettingsDialog(false);
  }, []);

  const setLearningLanguage = useCallback((nextLanguage: AppLanguage) => {
    stopDeviceSpeech();
    setLanguage(nextLanguage);
    saveLanguage(nextLanguage);
  }, []);

  const launchRegisteredGame = useCallback((gameId: string) => {
    const game = HUB_GAMES.find((item) => item.id === gameId);
    if (!game) return;
    if (game.launchMode === 'arcade' && game.arcadeId) {
      navigateToGame('hub');
      window.setTimeout(() => window.dispatchEvent(new CustomEvent('agriwisdom:launch-game', { detail: { gameId: game.arcadeId } })), 0);
      return;
    }
    if (game.tab) navigateToGame(game.tab);
  }, [navigateToGame]);

  const openRatingModal = useCallback((score: number, gameTitle: string, scoreUnit = '/100', gameId = activeGame) => {
    setRatingTarget({ score, scoreUnit, gameTitle, gameId });
    setShowRatingModal(true);
  }, [activeGame]);

  const handleShowRating = useCallback(async (rating: RatingData, gameId: string) => {
    setUserRating(rating);
    // Keep the existing anonymous category aggregates unchanged.
    (['overall', 'usability', 'learning_value', 'performance'] as const).forEach((category) => {
      const value = rating[category];
      if (Number.isInteger(value) && value >= 1 && value <= 5) queueGameRating(value, category);
    });
    // Written feedback is stored separately and remains private until explicitly
    // consented to and manually approved by a moderator.
    if (rating.feedback.trim() || rating.newGameSuggestions.trim() || rating.wouldRecommend !== null) {
      await submitCommunityReview({
        gameId, rating: rating.overall, comment: rating.feedback,
        wouldRecommend: rating.wouldRecommend, gameSuggestion: rating.newGameSuggestions,
        publishConsent: rating.publishConsent,
      });
    }
  }, []);

  const unlockAchievement = (id: string) => {
    if (gameState.unlockedAchievements.includes(id)) return;
    queueAchievement(id);
    
    const achievement = ACHIEVEMENTS.find(a => a.id === id);
    if (achievement) {
      playSound('success', soundEnabled);
      setShowAchievement(achievement);
      setGameState(prev => prev.unlockedAchievements.includes(id) ? prev : ({
        ...prev,
        unlockedAchievements: [...prev.unlockedAchievements, id]
      }));
      setTimeout(() => setShowAchievement(null), 4000);
    }
  };

  const updatePhase = (newPhase: Phase, scoreAfterCompletion = gameState.score) => {
    playSound('complete', soundEnabled);
    setGameState(prev => ({ ...prev, phase: newPhase }));
    
    if (newPhase === 'summary') {
      unlockAchievement('quick_learner');
      if (scoreAfterCompletion >= 100 * DIFFICULTY_SETTINGS[gameState.difficulty].multiplier) {
        unlockAchievement('smart_farmer');
      }
    }
  };
  
  const addScore = (points: number) => {
    const multiplier = DIFFICULTY_SETTINGS[gameState.difficulty].multiplier;
    setGameState(prev => ({ ...prev, score: prev.score + Math.round(points * multiplier) }));
  };

  const deductScore = (points: number) => {
    playSound('think', soundEnabled);
    setGameState(prev => ({ ...prev, score: Math.max(0, prev.score - points), hintsUsed: prev.hintsUsed + 1 }));
  };
  
  const addFinding = (finding: string) => {
    playSound('success', soundEnabled);
    setGameState(prev => ({ ...prev, findings: [...prev.findings, finding] }));
  };

  const resetGame = () => {
    playSound('click', soundEnabled);
    resetDiagnosisSession();
    setGameState({ phase: 'intro', score: 0, findings: [], unlockedAchievements: [], difficulty: 'easy', hintsUsed: 0 });
  };

  const setDifficulty = (difficulty: Difficulty) => {
    setGameState(prev => ({ ...prev, difficulty }));
  };

  // A live or restored in-progress session, surfaced as a "Continue" card on the hub.
  const diagnosisSession: GameState | null = gameState.phase === 'intro' || gameState.phase === 'summary' ? null : gameState;

  return (
    <div className="min-h-screen bg-green-950 text-white font-sans selection:bg-yellow-300 selection:text-green-950">
      <WebMcpBridge onLaunchGame={launchRegisteredGame} onSetLanguage={setLearningLanguage} onSetReadAloud={setReadAloudPreference} language={language} readAloud={readAloudEnabled} />
      {/* Splash Screen */}
      <AnimatePresence>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      </AnimatePresence>

      {/* Journey completion toast */}
      <AnimatePresence>
        {journeyToast && (
          <JourneyToast
            toast={journeyToast}
            onNext={(game) => { setJourneyToast(null); navigateToGame(game); }}
            onDismiss={() => setJourneyToast(null)}
            language={language}
          />
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <RatingModal 
        isOpen={showRatingModal} 
        onClose={() => setShowRatingModal(false)}
        score={ratingTarget?.score ?? gameState.score}
        scoreUnit={ratingTarget?.scoreUnit ?? '/100'}
        gameTitle={ratingTarget?.gameTitle ?? copy.diagnosis}
        gameId={ratingTarget?.gameId ?? activeGame}
        onShowRating={(rating, gameId) => handleShowRating(rating, gameId)}
      />

      <SettingsDialog
        isOpen={showSettingsDialog}
        language={language}
        readAloudEnabled={readAloudEnabled}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        onClose={() => setShowSettingsDialog(false)}
        onLanguageChange={setLearningLanguage}
        onReadAloudChange={setReadAloudPreference}
        onSoundChange={setSoundEnabled}
        onReducedMotionChange={setReducedMotion}
        onResetProgress={clearLearningProgress}
      />

      <ProfileDialog
        isOpen={showProfileDialog}
        profile={profile}
        defaultReadAloud={readAloudEnabled}
        onSave={handleProfileSave}
        onSkip={() => setShowProfileDialog(false)}
        copy={copy}
        language={language}
      />

      {/* Achievement Notification */}
      <AnimatePresence>
        {showAchievement && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-0 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4"
          >
            <div className="bg-green-900 text-white p-4 rounded-2xl shadow-2xl border-2 border-yellow-400/50 flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-yellow-500/20 text-yellow-400`}>
                <showAchievement.icon className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-black text-yellow-400 uppercase tracking-widest mb-1">অর্জন আনলক হয়েছে!</div>
                <div className="font-black text-lg leading-tight text-white">{showAchievement.title}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* Minimal shell: one Home button opens the complete navigation and utility drawer. */}
      <AnimatePresence initial={false}>
        {!isGameView && activeGame !== 'hub' && (
          <motion.header
            initial={{ y: -72, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -72, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-20 border-b border-white/10 bg-green-950/70 backdrop-blur-md"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2.5 sm:px-5 lg:px-8">
              <button
                type="button"
                onClick={() => navigateToGame('hub')}
                className="inline-flex min-w-0 items-center gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
                aria-label={language === 'bn' ? 'Agri Wisdom হোম' : 'Agri Wisdom home'}
                title={language === 'bn' ? 'হোমে ফিরুন' : 'Go home'}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center text-yellow-300">
                  <Wheat className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-base font-black leading-tight tracking-tight text-yellow-300 sm:text-lg">{copy.brandName}</span>
                  <span className="block truncate text-[11px] leading-tight text-white/55 sm:text-xs">{copy.brandDescriptor}</span>
                </span>
              </button>
              <button
                type="button"
                ref={homeDrawerTriggerRef}
                onClick={() => setShowHomeDrawer(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-transparent text-white/85 transition hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
                aria-label={language === 'bn' ? 'হোম ও দ্রুত নেভিগেশন খুলুন' : 'Open Home and quick navigation'}
                title={language === 'bn' ? 'হোম ও দ্রুত নেভিগেশন' : 'Home and quick navigation'}
                aria-expanded={showHomeDrawer}
                aria-controls="home-navigation-drawer"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showHomeDrawer && !isGameView && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHomeDrawer(false)}
              className="fixed inset-0 z-[90] cursor-default bg-black/65 backdrop-blur-[2px]"
              aria-label={language === 'bn' ? 'মেনু বন্ধ করুন' : 'Close navigation menu'}
              tabIndex={-1}
            />
            <motion.aside
              ref={homeDrawerRef}
              id="home-navigation-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="home-drawer-title"
              initial={{ x: '100%', opacity: 0.8 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0.8 }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[91] flex w-full max-w-md flex-col border-l border-white/10 bg-green-950/98 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Wheat className="h-6 w-6 text-yellow-300" />
                  <div>
                    <h2 id="home-drawer-title" className="text-base font-black text-yellow-200">{language === 'bn' ? 'হোম ও দ্রুত নেভিগেশন' : 'Home & Quick Navigation'}</h2>
                    <p className="text-[11px] text-white/50">{language === 'bn' ? 'সব গেম, টুলস ও সেটিংস এক জায়গায়' : 'Games, tools and settings in one place'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowHomeDrawer(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-transparent text-white/70 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'বন্ধ করুন' : 'Close'} title={language === 'bn' ? 'বন্ধ করুন' : 'Close'}>
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-5 py-5">
                <section aria-labelledby="drawer-games-title">
                  <h3 id="drawer-games-title" className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-yellow-300/80">{language === 'bn' ? 'গেম ও শেখার পথ' : 'GAMES & LEARNING PATH'}</h3>
                  <nav className="grid grid-cols-2 gap-1.5" aria-label={language === 'bn' ? 'গেম নেভিগেশন' : 'Game navigation'}>
                    {([
                      { id: 'hub' as const, label: copy.hub, icon: Gamepad2 },
                      { id: 'diagnosis' as const, label: copy.diagnosis, icon: Microscope },
                      { id: 'farmer' as const, label: copy.farmer, icon: Sprout },
                      { id: 'anything' as const, label: copy.scout, icon: Eye },
                      { id: 'wizard' as const, label: language === 'bn' ? 'ক্রপ ডাক্তার উইজার্ড' : 'Crop Doctor Wizard', icon: Stethoscope },
                      { id: 'snake3d' as const, label: copy.snake3d, icon: Worm },
                      { id: 'triangle3d' as const, label: copy.triangle3d, icon: Triangle },
                      { id: 'patch3d' as const, label: copy.patch3d, icon: Puzzle },
                    ]).map((item) => (
                      <button key={item.id} type="button" onClick={() => { setShowHomeDrawer(false); navigateToGame(item.id); }} aria-current={activeGame === item.id ? 'page' : undefined} className="flex min-h-11 items-center gap-3 rounded-xl bg-transparent px-3 py-2 text-left text-sm font-semibold text-white/80 transition hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400">
                        <item.icon className="h-[18px] w-[18px] shrink-0 text-yellow-300" />
                        <span className="min-w-0 truncate">{item.label}</span>
                      </button>
                    ))}
                  </nav>
                </section>

                <section aria-labelledby="drawer-tools-title">
                  <h3 id="drawer-tools-title" className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-yellow-300/80">{language === 'bn' ? 'কৃষি সহায়ক অ্যাপ' : 'AGRICULTURE COMPANION APPS'}</h3>
                  <div className="space-y-2">
                    {([
                      { name: language === 'bn' ? 'ডায়াগনস্টিক ফিল্ড গাইড' : 'Diagnostic Field Guide', href: 'https://moniruzjaman.github.io/diagnostic-field-guide/', image: 'https://moniruzjaman.github.io/diagnostic-field-guide/og-image.jpg?v=5', alt: 'Diagnostic Field Guide preview' },
                      { name: language === 'bn' ? 'উদ্ভিদ গোয়েন্দা · CABI' : 'Plant Detective · CABI', href: 'https://cabi-diagnosis.vercel.app/', image: 'https://cabi-diagnosis.vercel.app/og-share.png', alt: 'Plant Detective CABI preview' },
                      { name: language === 'bn' ? 'পেস্টিসাইডনেক্সট · AgriChem' : 'PesticideNext · AgriChem', href: 'https://agrichem-guide.vercel.app/?from=share', image: 'https://agrichem-guide.vercel.app/og-image.png?v=20261223', alt: 'AgriChem PesticideNext preview' },
                      { name: language === 'bn' ? 'উদ্ভাবক ও সহযোগী অ্যাপ' : 'Innovator & Companion Apps', href: 'https://moniruzjaman.github.io/portfolio/', image: 'https://moniruzjaman.github.io/portfolio/portrait.jpg', alt: 'Agri Wisdom innovator and companion apps preview' },
                    ]).map((item) => (
                      <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => setShowHomeDrawer(false)} className="flex items-center gap-3 rounded-xl bg-transparent p-2 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400">
                        <img src={item.image} alt={item.alt} width={80} height={45} loading="lazy" decoding="async" className="h-11 w-20 shrink-0 rounded-md object-cover" />
                        <span className="min-w-0 flex-1 text-sm font-semibold text-white/85">{item.name}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-white/45" />
                      </a>
                    ))}
                  </div>
                </section>

                <section aria-labelledby="drawer-settings-title">
                  <h3 id="drawer-settings-title" className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-yellow-300/80">{language === 'bn' ? 'দ্রুত সেটিংস ও সুবিধা' : 'QUICK SETTINGS & TOOLS'}</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <button type="button" onClick={() => { setShowHomeDrawer(false); setShowProfileDialog(true); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={copy.profile} title={copy.profile}><UserRound className="h-5 w-5" /><span className="sr-only">{copy.profile}</span></button>
                    <button type="button" onClick={() => { setShowHomeDrawer(false); setShowSettingsDialog(true); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'সেটিংস' : 'Settings'} title={language === 'bn' ? 'সেটিংস' : 'Settings'}><Languages className="h-5 w-5" /></button>
                    <button type="button" onClick={() => { setShowHomeDrawer(false); handleShare(); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'শেয়ার করুন' : 'Share'} title={language === 'bn' ? 'শেয়ার করুন' : 'Share'}><Share2 className="h-5 w-5" /></button>
                    <button type="button" onClick={toggleReadAloud} aria-pressed={readAloudEnabled} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={readAloudEnabled ? copy.readAloudOff : copy.readAloudOn} title={readAloudEnabled ? copy.readAloudOff : copy.readAloudOn}>{readAloudEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}</button>
                    <button type="button" onClick={() => { const nextLanguage: AppLanguage = language === 'bn' ? 'en' : 'bn'; stopDeviceSpeech(); setLearningLanguage(nextLanguage); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'Switch to English' : 'বাংলায় বদলান'} title={language === 'bn' ? 'Switch to English' : 'বাংলায় বদলান'}><Languages className="h-5 w-5" /></button>
                    <button type="button" onClick={() => { setShowHomeDrawer(false); setIsEncyclopediaOpen(true); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={copy.encyclopedia} title={copy.encyclopedia}><BookOpen className="h-5 w-5" /></button>
                    <button type="button" onClick={() => setSoundEnabled((value) => !value)} aria-pressed={soundEnabled} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={soundEnabled ? (language === 'bn' ? 'গেমের শব্দ বন্ধ করুন' : 'Turn game sound off') : (language === 'bn' ? 'গেমের শব্দ চালু করুন' : 'Turn game sound on')} title={soundEnabled ? (language === 'bn' ? 'গেমের শব্দ বন্ধ করুন' : 'Turn game sound off') : (language === 'bn' ? 'গেমের শব্দ চালু করুন' : 'Turn game sound on')}>{soundEnabled ? <Music2 className="h-5 w-5" /> : <Music className="h-5 w-5" />}</button>
                    <button type="button" onClick={() => { setShowHomeDrawer(false); navigateToGame('hub'); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-white/75 hover:bg-white/5 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'হোম পেজ' : 'Home page'} title={language === 'bn' ? 'হোম পেজ' : 'Home page'}><Wheat className="h-5 w-5" /></button>
                    {installPromptEvent && <button type="button" onClick={() => { void handleInstallApp(); }} className="flex h-12 items-center justify-center rounded-xl bg-transparent text-yellow-200 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400" aria-label={language === 'bn' ? 'অ্যাপ ইনস্টল করুন' : 'Install app'} title={language === 'bn' ? 'অ্যাপ ইনস্টল করুন' : 'Install app'}><Download className="h-5 w-5" /></button>}
                  </div>
                  {!installPromptEvent && <p className="mt-2 text-[11px] leading-5 text-white/40">{language === 'bn' ? 'ইনস্টল অপশন না এলে ব্রাউজারের মেনু থেকে “Install app” বা “Add to Home screen” বেছে নিন।' : 'If Install is not offered here, choose “Install app” or “Add to Home screen” from your browser menu.'}</p>}
                </section>
              </div>
              <div className="shrink-0 border-t border-white/10 px-5 py-3 text-center text-[10px] text-white/40">Agri Wisdom · {language === 'bn' ? 'কৃষি শেখা, খেলার ছলে' : 'Learn agriculture by playing'}</div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <FieldScenery language={language} compact={activeGame !== 'hub'} />
      <main id="main-content" className={isGameView ? 'fixed inset-0 z-30 h-[100dvh] w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent p-0' : activeGame === 'hub' ? 'fixed inset-0 z-30 h-[100dvh] w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent p-0' : 'mx-auto min-h-[55vh] w-full max-w-7xl px-3 py-5 sm:px-5 sm:py-7 lg:px-8 lg:py-9'}>
        {/* Keep every game mounted and toggle visibility with CSS: in-game session state
            survives tab switches — the iframe games keep their live DOM for reload resume,
            and the React diagnosis keeps its phase UI. */}
        {activeGame === 'farmer' && <GameFrameBackButton language={language} onBack={() => navigateToGame('hub')} />}
        {activeGame === 'anything' && <GameFrameBackButton language={language} onBack={() => navigateToGame('hub')} />}
        {activeGame === 'diagnosis' && <GameFrameBackButton language={language} onBack={() => navigateToGame('hub')} />}
        {activeGame === 'wizard' && <GameFrameBackButton language={language} onBack={() => navigateToGame('hub')} />}
        <div className={activeGame === 'farmer' ? 'fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden' : 'hidden'}>
          <SmartFarmerGame3Tab key="farmer-game" readAloud={readAloudEnabled && activeGame === 'farmer'} language={language} />
        </div>
        <div className={activeGame === 'anything' ? 'fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden' : 'hidden'}>
          <GameAnythingTab key="game-anything" />
        </div>
        <div className={activeGame === 'wizard' ? 'fixed inset-0 z-30 h-[100dvh] w-screen overflow-hidden' : 'hidden'}>
          <GameErrorBoundary label={language === 'bn' ? 'ফসল ডাক্তার উইজার্ড' : 'Crop Doctor Wizard'} onRetry={() => setWizardRetry((n) => n + 1)}>
            <Suspense fallback={<Loading3D label={language === 'bn' ? 'ফসল ডাক্তার উইজার্ড' : 'Crop Doctor Wizard'} />}>
              <WizardGame key={`wizard-${wizardRetry}`} language={language} soundEnabled={soundEnabled} readAloud={readAloudEnabled && activeGame === 'wizard'} onBack={() => navigateToGame('hub')} onComplete={(score, maxScore) => completeStage('wizard', Math.round((score / Math.max(1, maxScore)) * 100), true)} onShareResult={(score, maxScore) => shareArcadeResult('crop-doctor-wizard', score, maxScore)} />
            </Suspense>
          </GameErrorBoundary>
        </div>
        <div className={activeGame === 'snake3d' ? '' : 'hidden'}>
          <GameErrorBoundary label={copy.snake3d} onRetry={() => retry3DGame('snake3d')}>
            <Suspense fallback={<Loading3D label={copy.snake3d} />}>
              <FieldSnake3D key={`snake3d-${game3dRetry.snake3d}`} language={language} soundEnabled={soundEnabled} readAloud={readAloudEnabled} onBack={() => navigateToGame('hub')} onImmersive={setImmersive3D} onUnlockAchievement={unlockAchievement} onShareResult={(resultScore) => share3DResult('snake3d', resultScore)} onRateGame={(resultScore) => openRatingModal(resultScore, copy.snake3d, language === 'bn' ? ' পয়েন্ট' : ' points')} />
            </Suspense>
          </GameErrorBoundary>
        </div>
        <div className={activeGame === 'triangle3d' ? '' : 'hidden'}>
          <GameErrorBoundary label={copy.triangle3d} onRetry={() => retry3DGame('triangle3d')}>
            <Suspense fallback={<Loading3D label={copy.triangle3d} />}>
              <DiseaseTriangle3D key={`triangle3d-${game3dRetry.triangle3d}`} language={language} soundEnabled={soundEnabled} readAloud={readAloudEnabled} onBack={() => navigateToGame('hub')} onImmersive={setImmersive3D} onUnlockAchievement={unlockAchievement} onShareResult={(resultScore) => share3DResult('triangle3d', resultScore)} onRateGame={(resultScore) => openRatingModal(resultScore, copy.triangle3d, language === 'bn' ? ' পয়েন্ট' : ' points')} />
            </Suspense>
          </GameErrorBoundary>
        </div>
        <div className={activeGame === 'patch3d' ? '' : 'hidden'}>
          <GameErrorBoundary label={copy.patch3d} onRetry={() => retry3DGame('patch3d')}>
            <Suspense fallback={<Loading3D label={copy.patch3d} />}>
              <BrokenParts3D key={`patch3d-${game3dRetry.patch3d}`} language={language} soundEnabled={soundEnabled} readAloud={readAloudEnabled} onBack={() => navigateToGame('hub')} onImmersive={setImmersive3D} onUnlockAchievement={unlockAchievement} onShareResult={(resultScore) => share3DResult('patch3d', resultScore)} onRateGame={(resultScore) => openRatingModal(resultScore, copy.patch3d, language === 'bn' ? ' পয়েন্ট' : ' points')} />
            </Suspense>
          </GameErrorBoundary>
        </div>
        <div className={activeGame === 'hub' ? 'relative isolate min-h-[100dvh] w-full overflow-hidden' : 'hidden'}>
          <div className="relative z-10 min-h-[100dvh] px-3 pb-10 pt-20 sm:px-5 sm:pt-24">
            <div className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-[max(.75rem,env(safe-area-inset-top))] sm:px-5">
              <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl border border-white/20 bg-slate-950/45 px-3 py-2 shadow-xl backdrop-blur-xl">
                <button type="button" onClick={() => navigateToGame('hub')} className="flex min-w-0 items-center gap-2 text-left" aria-label={language === 'bn' ? 'Agri Wisdom হোম' : 'Agri Wisdom home'}>
                  <Wheat className="h-6 w-6 shrink-0 text-yellow-300" />
                  <span className="min-w-0"><span className="block truncate text-sm font-black text-yellow-200 sm:text-base">{copy.brandName}</span><span className="hidden truncate text-[10px] text-white/65 sm:block">{language === 'bn' ? 'আপনার শেখার সঙ্গী' : 'Your learning companion'}</span></span>
                </button>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" onClick={() => setShowProfileDialog(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/15 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'প্রোফাইল খুলুন' : 'Open profile'} title={language === 'bn' ? 'আপনার শেখার সঙ্গী' : 'Your learning companion'}><UserRound className="h-5 w-5" /></button>
                  <button type="button" onClick={() => setShowSettingsDialog(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/15 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'সেটিংস খুলুন' : 'Open settings'} title={language === 'bn' ? 'কম বাধা, বেশি শেখা' : 'Less friction. More learning'}><Settings2 className="h-5 w-5" /></button>
                  <button type="button" onClick={() => setLearningLanguage(language === 'bn' ? 'en' : 'bn')} className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-2 text-xs font-black text-white/90 transition hover:bg-white/15 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'} title={language === 'bn' ? 'এক ট্যাপে ভাষা বদলান' : 'Switch language in one tap'}>{language === 'bn' ? 'EN' : 'বাং'}</button>
                  <button type="button" onClick={() => void handleShare()} className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/90 transition hover:bg-white/15 hover:text-yellow-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300" aria-label={language === 'bn' ? 'শেয়ার করুন' : 'Share'} title={language === 'bn' ? 'আপনার শেখার জয় ভাগ করুন' : 'Share your learning win'}><Share2 className="h-5 w-5" /></button>
                </div>
              </div>
            </div>
            <GameHub key="game-hub" onLaunch={navigateToGame} journey={journey} profile={profile} copy={copy} language={language} diagnosisSession={diagnosisSession} onRestartSession={resetGame} soundEnabled={soundEnabled} onUnlockAchievement={unlockAchievement} onShareResult={shareArcadeResult} />
          </div>
        </div>
        <div className={activeGame === 'diagnosis' ? 'min-h-full w-full px-3 pb-8 pt-16 sm:px-5' : 'hidden'}>
            <>
              {gameState.phase !== 'intro' && <DiagnosisProgressDrawer state={gameState} />}
              {gameState.phase === 'intro' && <IntroScreen key="intro" onStart={() => { playSound('click', soundEnabled); updatePhase('observe'); }} difficulty={gameState.difficulty} onDifficultyChange={setDifficulty} experience={profile?.experience ?? DEFAULT_PROFILE.experience} />}
              {gameState.phase === 'observe' && <PhaseObserve key="observe" readAloud={readAloudEnabled && activeGame === 'diagnosis'} soundEnabled={soundEnabled} score={gameState.score} hintsUsed={gameState.hintsUsed} onUseHint={() => deductScore(DIFFICULTY_SETTINGS[gameState.difficulty].hintCost)} onUnlockAchievement={unlockAchievement} onComplete={(ids) => { ids.forEach(id => addFinding('FIELD_EVIDENCE:' + id)); addScore(20); updatePhase('review'); }} difficulty={gameState.difficulty} />}
              {gameState.phase === 'review' && <PhaseEvidenceReview key="review" findings={gameState.findings} readAloud={readAloudEnabled && activeGame === 'diagnosis'} onContinue={() => updatePhase('diagnose')} />}
              {gameState.phase === 'diagnose' && <PhaseDiagnose key="diagnose" readAloud={readAloudEnabled && activeGame === 'diagnosis'} soundEnabled={soundEnabled} score={gameState.score} hintsUsed={gameState.hintsUsed} onUseHint={() => deductScore(DIFFICULTY_SETTINGS[gameState.difficulty].hintCost)} onUnlockAchievement={unlockAchievement} onComplete={(f) => { addFinding(f); addScore(20); updatePhase('measure'); }} difficulty={gameState.difficulty} findings={gameState.findings} />}
              {gameState.phase === 'measure' && <PhaseMeasure key="measure" readAloud={readAloudEnabled && activeGame === 'diagnosis'} soundEnabled={soundEnabled} score={gameState.score} hintsUsed={gameState.hintsUsed} onUseHint={() => deductScore(DIFFICULTY_SETTINGS[gameState.difficulty].hintCost)} onUnlockAchievement={unlockAchievement} onComplete={(f) => { addFinding(f); addScore(20); updatePhase('think'); }} difficulty={gameState.difficulty} />}
              {gameState.phase === 'think' && <PhaseThink key="think" readAloud={readAloudEnabled && activeGame === 'diagnosis'} soundEnabled={soundEnabled} score={gameState.score} hintsUsed={gameState.hintsUsed} onUseHint={() => deductScore(DIFFICULTY_SETTINGS[gameState.difficulty].hintCost)} onUnlockAchievement={unlockAchievement} onComplete={(f) => { addFinding(f); addScore(20); updatePhase('act'); }} difficulty={gameState.difficulty} />}
              {gameState.phase === 'act' && <PhaseAct key="act" readAloud={readAloudEnabled && activeGame === 'diagnosis'} soundEnabled={soundEnabled} score={gameState.score} hintsUsed={gameState.hintsUsed} onUseHint={() => deductScore(DIFFICULTY_SETTINGS[gameState.difficulty].hintCost)} onUnlockAchievement={unlockAchievement} onComplete={(f) => { addFinding(f); addScore(20); updatePhase('summary', gameState.score + Math.round(20 * DIFFICULTY_SETTINGS[gameState.difficulty].multiplier)); }} difficulty={gameState.difficulty} />}
              {gameState.phase === 'summary' && <SummaryScreen key="summary" state={gameState} onRestart={resetGame} soundEnabled={soundEnabled} onRateGame={() => openRatingModal(gameState.score, copy.diagnosis)} userRating={userRating} onShare={() => shareGameResult(gameState)} />}
            </>
        </div>
      </main>

      <Encyclopedia isOpen={isEncyclopediaOpen} onClose={() => setIsEncyclopediaOpen(false)} />

      <AnimatePresence initial={false}>
        {!isGameView && (
          <motion.footer
            initial={{ y: 110, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 110, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="mt-5 border-t border-white/10 bg-transparent"
          >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1.5 px-4 py-3 text-center text-[11px] text-white/50 sm:flex-row sm:px-5 sm:text-left">
          <p>© Agri Wisdom Game Hub <span className="mx-1 text-white/25">•</span> কৃষি শেখা, খেলার ছলে</p>
          <p className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            শিক্ষামূলক গেম ও সিমুলেশন
          </p>
        </div>
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Phase Components ---

function IntroScreen({ onStart, difficulty, onDifficultyChange, experience }: { onStart: () => void; difficulty: Difficulty; onDifficultyChange: (d: Difficulty) => void; experience: ExperienceLevel }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="relative min-h-[80vh] flex flex-col items-center justify-center p-6 md:p-12 overflow-hidden rounded-[3rem] shadow-2xl mt-4 max-w-5xl mx-auto"
    >
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-slate-950/20" />
        <motion.div 
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.3 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-slate-950/25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/15 via-slate-950/30 to-slate-950/55" />
        <div className="absolute inset-0 bg-grid-white opacity-10" />
      </div>

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Cloud className="absolute top-10 left-[-10%] text-white/10 w-40 h-40 animate-cloud" />
        <Cloud className="absolute top-40 left-[-20%] text-white/5 w-60 h-60 animate-cloud" style={{ animationDelay: '-15s', animationDuration: '80s' }} />
      </div>

      <div className="relative z-10 max-w-4xl w-full text-center space-y-12">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
        >
          <div className="inline-block px-6 py-2 bg-yellow-500/30 backdrop-blur-md border-2 border-yellow-400/60 rounded-full text-yellow-300 font-black text-sm uppercase tracking-[0.3em] mb-6">
            Smart Farmer Simulation 3.0
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-white italic leading-none tracking-tighter mb-4 drop-shadow-lg">
            ধানের ডাক্তার <span className="text-yellow-400 block md:inline drop-shadow-[0_0_30px_rgba(250,204,21,0.5)]">সিমুলেশন</span>
          </h1>
          <p className="text-white/90 text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed">
            CABI ৫-ধাপ প্রোটোকলে ধানের রোগ নির্ণয় — দেখা, বুঝা, মাপা, বিশ্লেষণ, ব্যবস্থা। আপনার হাত ধরে শিখবেন।
          </p>
        </motion.div>

        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="bg-green-900/80 backdrop-blur-md p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-8 shadow-2xl border-2 border-yellow-500/30"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-500/30 blur-2xl rounded-full animate-pulse" />
            <FarmerAvatar className="w-32 h-32 md:w-40 md:h-40 relative z-10" mood="normal" />
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-black text-yellow-400 mb-3 italic">সালাম! আমি কৃষক রহিম। 🌾</h2>
            <p className="text-white/90 text-xl leading-relaxed font-medium">
              আমার ৩ বিঘা জমিতে ধান লাগিয়েছি। গত সপ্তাহে ইউরিয়া দিয়েছিলাম, আজ সকালে দেখি কিছু গাছের পাতা হলুদ হয়ে যাচ্ছে। দোকানদার কড়া বিষ দিতে বলছে, কিন্তু আমি জানি ভুল ঔষধ দিলে ফসলও যাবে, টাকাও যাবে। আপনি কী পরামর্শ দেবেন? <span className="text-yellow-400 font-bold">CABI পদ্ধতিতে ধাপে ধাপে রোগ নির্ণয় করে সঠিক সিদ্ধান্ত নিন।</span>
            </p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="space-y-6"
        >
          <h3 className="text-2xl font-black text-white italic">দক্ষতা স্তর বেছে নিন <span className="text-yellow-400">(Select Difficulty)</span>:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((d) => {
              const settings = DIFFICULTY_SETTINGS[d];
              const isSelected = difficulty === d;
              return (
                <button
                  key={d}
                  onClick={() => onDifficultyChange(d)}
                  className={`p-6 rounded-3xl border-4 transition-all text-left group relative overflow-hidden
                    ${isSelected 
                      ? 'bg-yellow-500 border-yellow-400 text-green-950 shadow-[0_0_30px_rgba(250,204,21,0.5)]' 
                      : 'bg-green-900/50 border-green-700/50 text-white hover:bg-green-800/50 hover:border-green-600'}
                  `}
                >
                  <div className={`font-black text-xl mb-1 ${isSelected ? 'text-green-950' : 'text-yellow-400'}`}>{settings.label}</div>
                  <div className={`text-sm font-medium leading-tight ${isSelected ? 'text-green-900' : 'text-white/70'}`}>{settings.description}</div>
                  {isSelected && (
                    <motion.div layoutId="diff-check" className="absolute top-4 right-4">
                      <CheckCircle className="w-6 h-6 text-green-800" />
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        <section className="rounded-3xl border border-yellow-400/25 bg-green-950/75 p-5 sm:p-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <h3 className="text-xl font-black text-yellow-300">খেলার আগে: আপনার শুরুর দক্ষতা</h3>
            <span className="rounded-full bg-yellow-400/15 px-3 py-1.5 text-sm font-black text-yellow-200">শুরুর স্কোর: ০ / {100 * DIFFICULTY_SETTINGS[difficulty].multiplier}</span>
          </div>
          <p className="text-sm text-white/70 mb-4">এটি আপনার স্ব-মূল্যায়িত শুরুর স্তর; খেলার ফলাফলে কোন দক্ষতা কাজে দেখাতে পেরেছেন তা আলাদাভাবে দেখানো হবে।</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {SKILL_AREAS.map((skill) => <div key={skill.achievement} className="rounded-2xl bg-white/5 p-3">
              <div className="text-sm font-bold text-white">{skill.label}</div>
              <div className="mt-2 text-xs font-black text-yellow-300">{experience === 'advanced' ? 'অভিজ্ঞ' : experience === 'some' ? 'মৌলিক অভিজ্ঞতা' : 'শেখার শুরু'}</div>
            </div>)}
          </div>
        </section>

        <motion.button 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.6 }}
          onClick={onStart}
          className="group relative bg-emerald-600 hover:bg-emerald-700 text-white px-16 py-6 rounded-[2rem] font-black text-2xl shadow-[0_20px_40px_-10px_rgba(16,185,129,0.5)] transition-all active:scale-95 flex items-center gap-4 mx-auto overflow-hidden border-2 border-emerald-400"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          সিমুলেশন শুরু করুন 
          <ChevronRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
        </motion.button>
      </div>
    </motion.div>
  );
}

const FIELD_CASES: Record<number, { id: string; title: string; category: string; cue: string; note: string }> = {
  2: { id: 'blb', title: 'পাতার ডগা/কিনারা থেকে ঢেউখেলানো পোড়া দাগ', category: 'ব্যাকটেরিয়াজনিত রোগ', cue: 'জলভেজা হলুদ রেখা, ঢেউখেলানো কিনারা; ভোরে কখনও ব্যাকটেরিয়ার রস দেখা যেতে পারে।', note: 'শুধু হলুদ রং দিয়ে BLB নিশ্চিত নয়; BLS, খরা ও অন্যান্য কারণের সঙ্গে তুলনা করুন।' },
  5: { id: 'sheathrot', title: 'কচি শীষ ঘিরে ওপরের খোলে অনিয়মিত দাগ', category: 'ছত্রাকজনিত রোগ', cue: 'বুটিং পর্যায়ে ওপরের খোল আক্রান্ত; শীষ আংশিক আটকে যেতে পারে।', note: 'নিচের খোলে পানির কাছের দাগ হলে খোলপোড়া বেশি বিবেচ্য।' },
  7: { id: 'blast', title: 'পাতায় চোখ/হীরক আকৃতির দাগ', category: 'ছত্রাকজনিত রোগ', cue: 'দুই প্রান্ত সূচালো, ধূসর কেন্দ্র ও বাদামি কিনারা থাকতে পারে।', note: 'পাতা, গিঁট ও শীষের গলার ব্লাস্ট আলাদা উপস্থাপনা; সবগুলো ধারাবাহিকভাবে হয় না।' },
  12: { id: 'sheath', title: 'নিচের পাতার খোলে ডিম্বাকার ধূসর দাগ', category: 'ছত্রাকজনিত রোগ', cue: 'মাটি/পানির রেখার একটু ওপরে শুরু; অনুকূল পরিবেশে ওপরের দিকে ছড়াতে পারে।', note: 'ওপরের বুট-খোলের ক্ষত খোলপচার সঙ্গে তুলনা করুন।' },
  15: { id: 'nitrogen', title: 'পুরোনো পাতায় সমানভাবে ফ্যাকাশে হলুদভাব', category: 'পুষ্টিঘাটতি', cue: 'পুরোনো পাতায় তুলনামূলক সমান হলদে ভাব ও গাছের বৃদ্ধি কম হতে পারে।', note: 'জলাবদ্ধতা, শিকড়ের সমস্যা ও রোগেও হলদে ভাব হয়; সার প্রয়োগের আগে জমির ইতিহাস/মাটি যাচাই করুন।' },
  18: { id: 'bph', title: 'গাছের গোড়ায় রসচোষা পোকা ও হলদে গুচ্ছ', category: 'পোকামাকড়', cue: 'গোড়ার কাছে পাতার খোলের ভেতর বাদামী গাছফড়িং খুঁজুন; বেশি আক্রমণে hopperburn হতে পারে।', note: 'শুধু হলদে গুচ্ছ নয়—জীবন্ত পোকা ও তাদের ঘনত্ব পর্যবেক্ষণ করুন।' },
  21: { id: 'potassium', title: 'পুরোনো পাতার কিনারায় হলুদ/শুকনো পোড়া ভাব', category: 'পুষ্টিঘাটতি', cue: 'বিশেষত পুরোনো পাতার কিনারা থেকে হলদে/বাদামি পোড়া ভাব দেখা যেতে পারে।', note: 'BLB ও অন্য পাতার দাগের সঙ্গে গুলিয়ে যেতে পারে; পাতার দাগের ধরন, জমির ইতিহাস ও মাটি পরীক্ষা মিলিয়ে দেখুন।' },
  24: { id: 'stem', title: 'মাঝের কুশি শুকিয়ে যাওয়া বা শীষ সাদা হওয়া', category: 'পোকামাকড়', cue: 'কাণ্ডে ছিদ্র/কুঁড়ো বা মলসহ deadheart; শীষ আসার পর whitehead দেখা যেতে পারে।', note: 'BLB-এর kresek-ও মাঝের কুশি শুকাতে পারে; কাণ্ড, গোড়া ও শিকড় পরীক্ষা করুন।' },
};

const DIAGNOSIS_STEP_KEYS: Phase[] = ['observe', 'diagnose', 'measure', 'think', 'act'];

/** Collapsible session progress drawer: stats, CABI step checkmarks and collected evidence. */
const DiagnosisProgressDrawer = ({ state }: { state: GameState }) => {
  const [open, setOpen] = useState(false);
  const isBn = loadLanguage() === 'bn';
  const lang = isBn ? 'bn' : 'en';
  const indicatorPhase = state.phase === 'review' ? 'observe' : state.phase === 'summary' ? 'act' : state.phase;
  const currentIndex = DIAGNOSIS_STEP_KEYS.indexOf(indicatorPhase as 'observe' | 'diagnose' | 'measure' | 'think' | 'act');
  const evidence = state.findings.filter((item) => item.startsWith('FIELD_EVIDENCE:'));
  const evidenceTitles = evidence
    .map((item) => FIELD_CASES[Number(item.split(':')[1])]?.title)
    .filter((title): title is string => !!title);

  const stat = (label: string, value: string) => (
    <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2">
      <div className="text-[10px] font-black uppercase tracking-wide text-emerald-700">{label}</div>
      <div className="text-sm font-black text-emerald-950">{value}</div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white/85 px-4 py-2.5 text-left shadow-sm transition hover:border-emerald-300"
      >
        <span className="flex items-center gap-2 text-sm font-black text-emerald-900">
          <Activity className="h-4 w-4 text-emerald-600" />
          {isBn ? 'সেশন অগ্রগতি' : 'Session progress'}
        </span>
        <span className="flex items-center gap-2 text-xs font-bold text-emerald-700">
          <span>{isBn ? `স্কোর ${state.score}` : `Score ${state.score}`}</span>
          <span aria-hidden>·</span>
          <span>{DIAGNOSIS_PHASE_LABELS[state.phase][lang]}</span>
          <ChevronRight className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} />
        </span>
      </button>
      {open && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-2 rounded-2xl border border-emerald-100 bg-white/90 p-4 shadow-sm">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stat(isBn ? 'স্কোর' : 'Score', String(state.score))}
            {stat(isBn ? 'কষ্টের মাত্রা' : 'Difficulty', DIFFICULTY_SETTINGS[state.difficulty].label)}
            {stat(isBn ? 'সংগৃহীত প্রমাণ' : 'Evidence', String(evidence.length))}
            {stat(isBn ? 'হিন্ট ব্যবহার' : 'Hints used', String(state.hintsUsed))}
          </div>
          <div className="mt-3">
            <div className="text-xs font-black uppercase tracking-wide text-emerald-700">{isBn ? 'CABI ধাপসমূহ' : 'CABI steps'}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {DIAGNOSIS_STEP_KEYS.map((step, i) => {
                const done = i < currentIndex;
                const current = indicatorPhase === step;
                const label = DIAGNOSIS_PHASE_LABELS[step][lang];
                return (
                  <span
                    key={step}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${current ? 'border-yellow-400 bg-yellow-400/20 text-emerald-950' : done ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-400'}`}
                  >
                    {done ? <CheckCircle className="h-3.5 w-3.5" /> : <span className={`h-2 w-2 rounded-full ${current ? 'bg-yellow-500' : 'bg-slate-300'}`} />}
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
          {evidenceTitles.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-black uppercase tracking-wide text-emerald-700">{isBn ? 'সংগৃহীত আলামত' : 'Collected evidence'}</div>
              <ul className="mt-1.5 space-y-1">
                {evidenceTitles.map((title, i) => (
                  <li key={`${title}-${i}`} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> {title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

function PhaseObserve({ onComplete, readAloud, soundEnabled, score, hintsUsed, onUseHint, onUnlockAchievement, difficulty }: { onComplete: (ids: number[]) => void; readAloud: boolean; soundEnabled: boolean; score: number; hintsUsed: number; onUseHint: () => void; onUnlockAchievement: (id: string) => void; difficulty: Difficulty }) {
  const getHotspots = (d: Difficulty) => {
    if (d === 'easy') return [2, 7, 15];
    if (d === 'medium') return [2, 7, 12, 15, 18];
    return [2, 5, 7, 12, 15, 18, 21, 24];
  };
  const hotspots = getHotspots(difficulty);
  const [found, setFound] = useState<number[]>([]);
  useEffect(() => {
    if (found.length === hotspots.length) onUnlockAchievement('perfect_scout');
  }, [found.length, hotspots.length]);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="space-y-6 max-w-5xl mx-auto">
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl sm:text-3xl font-black text-emerald-900 flex items-center gap-3 italic"><Eye className="w-8 h-8 text-emerald-600" /> {CABI_TERMS.observe}</h2>
          <HintButton hint="এটি একটি মিশ্র ধানের মাঠ। পাতার ডগা, পাতার মাঝ, পুরোনো পাতা, ওপর-নিচের খোল, গাছের গোড়া ও কাণ্ড—সব অংশ পরীক্ষা করুন। একই রকম হলদে ভাবের পেছনে ভিন্ন কারণ থাকতে পারে।" onUse={onUseHint} score={score} soundEnabled={soundEnabled} phase="observe" context={AI_PHASE_CONTEXT.observe} difficulty={difficulty} hintsUsed={hintsUsed} />
        </div>
        <AvatarDialog autoRead={readAloud} text={`এটি মিশ্র সমস্যাযুক্ত ধানের মাঠ। সব লক্ষণ একই রোগের নয়। মাঠে 'W' প্যাটার্নে হাঁটুন; পাতার ডগা, মাঝ, পুরোনো পাতা, খোল, গোড়া ও কাণ্ড পরীক্ষা করুন। নমুনা সংগ্রহ করলে প্রতিটি আলামত আলাদাভাবে নথিভুক্ত হবে।`} mood="normal" />
      </div>
      <div className="relative aspect-[3/4] sm:aspect-[16/9] md:aspect-[21/9] bg-emerald-800 rounded-[1.5rem] sm:rounded-[2rem] shadow-2xl overflow-hidden border-4 border-white/10">
        <FieldWorld difficulty={difficulty} hotspots={hotspots} soundEnabled={soundEnabled} hintsUsed={hintsUsed}
          onSymptomFound={(id) => setFound(prev => prev.includes(id) ? prev : [...prev, id])}
          onFieldDiscovery={(title, text) => { if (readAloud) speakDevice(`${title}. ${text}`); }} />
      </div>
      <div className="glass-panel p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div><div className="text-xs font-bold text-emerald-700">সংগৃহীত আলামত</div><div className="text-2xl font-black text-slate-800">{found.length} / {hotspots.length}</div><p className="text-xs text-slate-500">রোগ, পুষ্টিঘাটতি ও পোকার লক্ষণ আলাদা করে পর্যালোচনা হবে।</p></div>
        <button disabled={found.length < hotspots.length} onClick={() => onComplete(found)} className={`px-8 py-4 rounded-2xl font-black text-lg ${found.length === hotspots.length ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}>আলামত পর্যালোচনা <ChevronRight className="inline ml-2" /></button>
      </div>
    </motion.div>
  );
}

function PhaseEvidenceReview({ findings, onContinue, readAloud }: { findings: string[]; onContinue: () => void; readAloud: boolean }) {
  const ids = findings.filter(item => item.startsWith('FIELD_EVIDENCE:')).map(item => Number(item.split(':')[1]));
  const evidence = ids.map(id => FIELD_CASES[id]).filter(Boolean);
  const groups = ['ব্যাকটেরিয়াজনিত রোগ', 'ছত্রাকজনিত রোগ', 'পোকামাকড়', 'পুষ্টিঘাটতি'];
  const summary = groups.map(group => ({ group, items: evidence.filter(item => item.category === group) })).filter(group => group.items.length);
  const spoken = summary.map(group => group.group + ': ' + group.items.map(item => item.title + '. ' + item.cue).join('. ')).join('. ');
  useEffect(() => { if (readAloud && spoken) speakDevice('মাঠের প্রমাণ পর্যালোচনা। ' + spoken); }, [readAloud, spoken]);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-5">
      <div className="glass-panel rounded-3xl p-5 sm:p-7">
        <h2 className="text-2xl sm:text-3xl font-black text-emerald-900">মাঠের প্রমাণ পর্যালোচনা</h2>
        <p className="mt-2 text-sm text-slate-600">সংগৃহীত আলামতগুলো কারণের ধরন অনুযায়ী সাজানো হয়েছে। একই মাঠে একাধিক সমস্যা থাকতে পারে; এই তালিকা চূড়ান্ত রোগনির্ণয় নয়।</p>
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {groups.map(group => <div key={group} className="rounded-xl bg-emerald-50 p-3"><div className="text-xs text-emerald-800">{group}</div><div className="text-2xl font-black text-emerald-950">{evidence.filter(item => item.category === group).length}</div></div>)}
        </div>
      </div>
      {summary.map(group => <section key={group.group} className="glass-panel rounded-2xl p-4"><h3 className="font-black text-emerald-900">{group.group}</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{group.items.map(item => <article key={item.id} className="rounded-xl border border-emerald-100 bg-white p-3"><div className="font-bold text-slate-900">{item.title}</div><p className="mt-1 text-sm text-slate-700">{item.cue}</p><p className="mt-2 text-xs text-amber-800">যাচাই করুন: {item.note}</p></article>)}</div></section>)}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">সতর্কতা: লক্ষণের মিল মানেই নিশ্চিত রোগ নয়। পুষ্টি নির্ণয়ে মাটি/উদ্ভিদ পরীক্ষা এবং পোকা শনাক্তে গোড়া ও কাণ্ড সরাসরি পরীক্ষা প্রয়োজন হতে পারে। বাস্তব ব্যবস্থাপনার আগে স্থানীয় DAE/BRRI পরামর্শ নিন।</div>
      <button onClick={onContinue} className="w-full rounded-2xl bg-emerald-700 px-6 py-4 font-black text-white">সব আলামত মিলিয়ে কারণ নির্বাচন করুন <ChevronRight className="inline ml-2" /></button>
    </motion.div>
  );
}

function PhaseDiagnose({ onComplete, readAloud, soundEnabled, score, hintsUsed, onUseHint, onUnlockAchievement, difficulty, findings }: { onComplete: (f: string) => void; readAloud: boolean; soundEnabled: boolean; score: number; hintsUsed: number; onUseHint: () => void; onUnlockAchievement: (id: string) => void; difficulty: Difficulty; findings: string[] }) {
  const evidenceIds = findings.filter(item => item.startsWith('FIELD_EVIDENCE:')).map(item => Number(item.split(':')[1]));
  const expected = [...new Set(evidenceIds.map(id => FIELD_CASES[id]?.id).filter(Boolean))];
  const options = [
    { id:'blb', label:'ব্যাকটেরিয়াজনিত পাতাপোড়া (BLB)', why:'পাতার ডগা/কিনারা থেকে জলভেজা, ঢেউখেলানো পোড়া দাগ; ভোরে কখনও ব্যাকটেরিয়ার রস।' },
    { id:'blast', label:'ধানের ব্লাস্ট', why:'দুই প্রান্ত সূচালো, ধূসর কেন্দ্র ও বাদামি কিনারাযুক্ত চোখ/হীরক আকৃতির দাগ।' },
    { id:'sheathrot', label:'ধানের খোলপচা', why:'বুটিং পর্যায়ে কচি শীষকে ঘিরে থাকা ওপরের খোল আক্রান্ত হতে পারে।' },
    { id:'sheath', label:'ধানের খোলপোড়া', why:'সাধারণত মাটি/পানির রেখার সামান্য ওপরে নিচের খোলে দাগ শুরু হয়।' },
    { id:'bph', label:'বাদামী গাছফড়িং', why:'গোড়ার কাছে পাতার খোলের ভেতর জীবন্ত ফড়িং খুঁজুন; hopperburn একা যথেষ্ট নয়।' },
    { id:'stem', label:'কাণ্ড ছিদ্রকারী পোকা', why:'কাণ্ডে ছিদ্র/কুঁড়ো, deadheart বা crop stage অনুযায়ী whitehead পরীক্ষা করুন।' },
    { id:'nitrogen', label:'নাইট্রোজেন ঘাটতি', why:'পুরোনো পাতায় তুলনামূলক সমান হলদে ভাব ও দুর্বল বৃদ্ধি হতে পারে; অন্য কারণ বাদ দিন।' },
    { id:'potassium', label:'পটাশিয়াম ঘাটতি', why:'পুরোনো পাতার কিনারায় হলুদ/শুকনো পোড়া ভাব হতে পারে; BLB-র সঙ্গে গুলিয়ে যেতে পারে।' },
  ];
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const correct = expected.length > 0 && expected.length === selected.length && expected.every(id => selected.includes(id));
  const toggle = (id: string) => { if (checked) return; setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); };
  const assess = () => { setChecked(true); if (correct) { playSound('success', soundEnabled); onUnlockAchievement('sharp_eye'); } else playSound('error', soundEnabled); };
  const matched = options.filter(option => selected.includes(option.id));
  useEffect(() => { if (readAloud && checked) speakDevice('আপনার নির্বাচিত কারণগুলো পর্যালোচনা করুন। ' + matched.map(item => item.label + '. ' + item.why).join('. ')); }, [readAloud, checked]);
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5 max-w-5xl mx-auto">
      <div className="glass-panel p-5 rounded-3xl"><div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-2xl sm:text-3xl font-black text-emerald-900"><Brain className="inline mr-2 text-emerald-600" /> একাধিক সম্ভাব্য কারণ নির্ণয়</h2><HintButton hint="প্রতিটি সংগৃহীত আলামতের জন্য তার নির্দিষ্ট অবস্থান, আকৃতি ও উদ্ভিদ অংশ মিলিয়ে দেখুন। একই মাঠে রোগ, পোকা ও পুষ্টিঘাটতি একসঙ্গে থাকতে পারে। শুধু হলুদ রং দেখে কারণ নির্বাচন করবেন না।" onUse={onUseHint} score={score} soundEnabled={soundEnabled} phase="diagnose" context={AI_PHASE_CONTEXT.diagnose} difficulty={difficulty} hintsUsed={hintsUsed} /></div><p className="mt-2 text-sm text-slate-600">মিশ্র মাঠে একাধিক সমস্যা থাকতে পারে। সংগৃহীত আলামতের ভিত্তিতে প্রযোজ্য সব কারণ নির্বাচন করুন; অনুমান করে অতিরিক্ত কারণ যোগ করবেন না।</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map(option => <button key={option.id} type="button" onClick={() => toggle(option.id)} disabled={checked} className={`rounded-2xl border-2 p-4 text-left ${selected.includes(option.id) ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white'} `}>
          <span className="flex items-center gap-3"><span className={`flex h-6 w-6 items-center justify-center rounded border ${selected.includes(option.id) ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-400'}`}>{selected.includes(option.id) ? '✓' : ''}</span><b className="text-slate-900">{option.label}</b></span>
          <span className="mt-2 block text-sm text-slate-600">{option.why}</span>
        </button>)}
      </div>
      {checked && <div className={`rounded-2xl p-4 text-sm ${correct ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'}`}><b>{correct ? 'সঠিক: সব সংগৃহীত সমস্যার সঙ্গে মিলেছে' : 'এখনও সব আলামত মেলেনি'}</b><p className="mt-1">{correct ? 'প্রতিটি সংগৃহীত আলামতের সম্ভাব্য কারণ সঠিকভাবে চিহ্নিত করেছেন।' : 'পর্যালোচনায় ফিরে প্রতিটি আলামতের অবস্থান, আকৃতি ও মাঠের বিস্তার আবার মিলিয়ে দেখুন।'}</p></div>}
      {!checked ? <button disabled={!selected.length} onClick={assess} className="w-full rounded-2xl bg-emerald-700 px-6 py-4 font-black text-white disabled:bg-slate-300">নির্বাচন যাচাই করুন</button> : correct ? <button onClick={() => onComplete('মিশ্র মাঠের সব সংগৃহীত আলামত পৃথকভাবে শ্রেণিবদ্ধ করা হয়েছে; এগুলো শিক্ষামূলক সম্ভাব্যতা, নিশ্চিত ল্যাব/বিশেষজ্ঞ নির্ণয় নয়।')} className="w-full rounded-2xl bg-emerald-700 px-6 py-4 font-black text-white">পরবর্তী ধাপ: ক্ষতির মাত্রা মাপুন <ChevronRight className="inline ml-2" /></button> : <button onClick={() => { setSelected([]); setChecked(false); }} className="w-full rounded-2xl bg-amber-600 px-6 py-4 font-black text-white">আবার চেষ্টা করুন</button>}
    </motion.div>
  );
}

function PhaseMeasure({ onComplete, readAloud, soundEnabled, score, hintsUsed, onUseHint, onUnlockAchievement, difficulty }: { onComplete: (f: string) => void; readAloud: boolean; soundEnabled: boolean; score: number; hintsUsed: number; onUseHint: () => void; onUnlockAchievement: (id: string) => void; difficulty: Difficulty }) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [assessed, setAssessed] = useState(false);
  const [mistakeMade, setMistakeMade] = useState(false);

  const getSettings = (d: Difficulty) => {
    if (d === 'easy') return { total: 8, infected: [1, 4, 7] };
    if (d === 'medium') return { total: 12, infected: [1, 4, 7, 10] };
    return { total: 16, infected: [1, 4, 7, 10, 13] };
  };
  const { total: totalHills, infected: infectedIndices } = getSettings(difficulty);
  
  const infectedPercent = Math.round((infectedIndices.length / totalHills) * 100);
  const incidenceSummary = `${infectedIndices.length}/${totalHills} গুচ্ছের ${infectedPercent}% নমুনায় লক্ষণ পাওয়া গেছে`;

  const togglePlant = (index: number) => {
    if (assessed) return;
    playSound('click', soundEnabled);
    setSelectedIndices(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleAssess = () => {
    setAssessed(true);
    const isCorrect = selectedIndices.length === infectedIndices.length && 
                      selectedIndices.every(i => infectedIndices.includes(i));
    if (isCorrect) {
      playSound('success', soundEnabled);
      if (!mistakeMade) onUnlockAchievement('master_surveyor');
    } else {
      playSound('error', soundEnabled);
      setMistakeMade(true);
    }
  };

  const isCorrect = selectedIndices.length === infectedIndices.length && 
                    selectedIndices.every(i => infectedIndices.includes(i));


  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 1.1 }} className="space-y-6 max-w-5xl mx-auto">
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-3xl font-black text-emerald-900 flex items-center gap-3 italic">
            <Ruler className="w-10 h-10 text-emerald-600" /> {CABI_TERMS.measure}
          </h2>
          <HintButton 
            hint="প্রতিটি নমুনা গুচ্ছে লক্ষণ আছে কি না যাচাই করুন। লক্ষণযুক্ত গুচ্ছের অনুপাতকে এই অনুশীলনে রোগের incidence হিসেবে দেখানো হচ্ছে; এটি রোগের severity বা স্প্রে-সীমা নয়." 
            onUse={onUseHint} 
            score={score} 
            soundEnabled={soundEnabled} 
            phase="measure"
            context={AI_PHASE_CONTEXT.measure}
            difficulty={difficulty}
            hintsUsed={hintsUsed}
          />
        </div>
        <AvatarDialog autoRead={readAloud} text={`রোগ শনাক্ত হলো — এখন নমুনা গুচ্ছে লক্ষণযুক্ত গাছের অনুপাত মাপুন। এটি রোগের incidence-এর অনুশীলন; severity বা অর্থনৈতিক দমন-সীমা নয়। প্রতিটি গুচ্ছ পরীক্ষা করুন।`} mood="thinking" />
      </div>

      {/* Disease incidence practice — not an ETL or spray threshold */}
      <div className="glass-panel p-4 rounded-2xl border border-white/10 bg-slate-50/50">
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold text-amber-700 uppercase tracking-widest">নমুনা পর্যবেক্ষণ · রোগের incidence</div>
          <div className="text-lg font-black text-slate-800">{incidenceSummary}</div>
          <p className="text-sm text-slate-600">এটি কেবল সিমুলেশনের নমুনা-হার। রোগের severity, অর্থনৈতিক ক্ষতিসীমা (ETL) বা স্প্রে করার নির্দেশ নয়। বাস্তব মাঠে প্রতিনিধিত্বশীল নমুনা, রোগের তীব্রতা, ফসলের পর্যায় এবং স্থানীয় BRRI/DAE পরামর্শ মিলিয়ে সিদ্ধান্ত নিন।</p>
        </div>
      </div>
      <div className="relative bg-emerald-900/90 rounded-[2.5rem] p-8 shadow-2xl border-4 border-white/10 overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1560493676-04071c5f467b?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-grid-white opacity-10" />
        
        {assessed && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 400 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-x-0 h-1 bg-emerald-400/50 shadow-[0_0_20px_#34d399] z-20"
          />
        )}

        <div className="relative z-10 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6">
          {Array.from({ length: totalHills }).map((_, i) => {
            const isInfected = infectedIndices.includes(i);
            const isSelected = selectedIndices.includes(i);
            
            return (
              <VisualAidTooltip 
                key={i}
                text={isInfected ? "লক্ষণযুক্ত গুচ্ছ: নমুনা incidence গণনায় অন্তর্ভুক্ত করুন।" : "এই নমুনায় দৃশ্যমান লক্ষণ নেই।"}
              >
                <motion.button
                  whileHover={{ scale: 1.05, rotate: isSelected ? 0 : [0, -2, 2, 0] }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => togglePlant(i)}
                  className={`relative aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 border-2 group
                    ${isSelected 
                      ? 'bg-white/30 border-white shadow-[0_0_20px_rgba(255,255,255,0.4)]' 
                      : 'bg-black/20 border-transparent hover:bg-white/10'}
                  `}
                >
                  <div className="relative">
                    <Sprout className={`w-12 h-12 sm:w-16 sm:h-16 transition-all duration-500
                      ${isInfected && (isSelected || assessed) ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : 'text-emerald-400'}
                      ${!isInfected && isSelected ? 'text-emerald-200' : ''}
                    `} />
                    {isInfected && (isSelected || assessed) && (
                      <motion.div 
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 bg-amber-400/20 blur-lg rounded-full"
                      />
                    )}
                  </div>
                  
                  {isSelected && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -right-2 bg-white text-emerald-600 rounded-full p-1 shadow-lg z-30">
                      <CheckCircle className="w-5 h-5" />
                    </motion.div>
                  )}

                  {assessed && isInfected && !isSelected && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg z-30">
                      <AlertTriangle className="w-5 h-5" />
                    </motion.div>
                  )}
                </motion.button>
              </VisualAidTooltip>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-6 glass-panel p-6 rounded-3xl">
        <div className="flex items-center gap-4">
          <div className="bg-amber-100 p-3 rounded-2xl">
            <Target className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-600 uppercase tracking-widest">আক্রান্ত গুচ্ছ চিহ্নিত</div>
            <div className="text-2xl font-black text-slate-800">{selectedIndices.length} <span className="text-slate-400">/ {infectedIndices.length}</span></div>
          </div>
        </div>

        {!assessed ? (
          <button
            disabled={selectedIndices.length === 0}
            onClick={handleAssess}
            className={`px-10 py-4 rounded-2xl font-black text-lg transition-all transform active:scale-95
              ${selectedIndices.length > 0 
                ? 'bg-slate-900 text-white hover:bg-black shadow-xl' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'}
            `}
          >
            পরিমাপ যাচাই করুন
          </button>
        ) : (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex-1 flex justify-end">
            {isCorrect ? (
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <div className="text-emerald-600 font-black">চমৎকার!</div>
                  <div className="text-slate-500 text-sm font-medium">নমুনা incidence: {infectedPercent}%</div>
                </div>
                <button
                  onClick={() => onComplete("নমুনা পর্যবেক্ষণ: " + totalHills + "টির মধ্যে " + infectedIndices.length + "টি গুচ্ছে লক্ষণ পাওয়া গেছে (" + infectedPercent + "% incidence)। এটি রোগের severity বা ETL নয়। এখন ঝুঁকি বিশ্লেষণে যাক.")}
                  className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-lg hover:bg-emerald-700 shadow-lg flex items-center gap-2"
                >
                  পরবর্তী ধাপ <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <div className="text-red-500 font-black">আবার চেষ্টা করুন</div>
                  <div className="text-slate-500 text-sm font-medium">কিছু আক্রান্ত গুচ্ছ বাদ পড়েছে</div>
                </div>
                <button
                  onClick={() => { setAssessed(false); setSelectedIndices([]); }}
                  className="bg-slate-200 text-slate-800 px-8 py-4 rounded-2xl font-black text-lg hover:bg-slate-300 flex items-center gap-2"
                >
                  <RotateCcw className="w-6 h-6" /> পুনরায় শুরু
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

type WeatherType = 'rainy' | 'sunny' | 'windy' | 'foggy';

interface WeatherScenario {
  type: WeatherType;
  title: string;
  desc: string;
  impact: string;
  bgUrl: string;
  icon: React.ElementType;
  riskOptions: { id: number; text: string; correct: boolean; why: string }[];
}

const WEATHER_SCENARIOS: WeatherScenario[] = [
  {
    type: 'rainy',
    title: 'ভারী বৃষ্টি (Heavy Rain)',
    desc: 'আগামী ৩ দিন ঝড়ো হাওয়া ও ভারী বৃষ্টির সম্ভাবনা রয়েছে।',
    impact: 'বৃষ্টির ঝাপটায় ব্যাকটেরিয়া দ্রুত এক গাছ থেকে অন্য গাছে ছড়িয়ে পড়ে। তীব্র বৃষ্টি ও বাতাস পাতায় ক্ষত করে রোগ প্রবেশের পথ খোলে।',
    bgUrl: 'https://images.unsplash.com/photo-1514632595863-608f81441848?q=80&w=1000&auto=format&fit=crop',
    icon: Droplets,
    riskOptions: [
      { id: 1, text: 'ঝুঁকি কম। বৃষ্টিতে ব্যাকটেরিয়া ধুয়ে যাবে।', correct: false, why: 'বৃষ্টি ব্যাকটেরিয়া ধোয়ায় না; বরং পানির ছাঁটা (splash dispersal) দিয়ে Xoo দ্রুত ছড়ায়। (Ref: IRRI BLB factsheet)' },
      { id: 2, text: 'মাঝারি ঝুঁকি। শুধু সার প্রয়োগ কমালেই হবে।', correct: false, why: 'শুধু সার কমালে যথেষ্ট নয়; বৃষ্টি+বাতাস মিলে রোগ দ্রুত ছড়ায়। সমন্বিত ব্যবস্থা দরকার।' },
      { id: 3, text: 'উচ্চ ঝুঁকি! বৃষ্টি ও বাতাস BLB রোগ দ্রুত মহামারী আকারে ছড়াতে পারে।', correct: true, why: 'সঠিক! বৃষ্টি ও বাতাস মিলে পাতা ক্ষত করে ও ব্যাকটেরিয়া ছড়িয়ে দেয় — এটি BLB মহামারীর প্রধান চালিকাশক্তি। (Ref: CABI Plantwise, IRRI)' },
    ]
  },
  {
    type: 'sunny',
    title: 'তীব্র রোদ (Intense Sun / Hot Dry)',
    desc: 'টানা কয়েকদিন ধরে আকাশ পরিষ্কার, তাপমাত্রা ৩৫°C+ এবং আপেক্ষিক আর্দ্রতা কম।',
    impact: 'তীব্র রোদ ও কম আর্দ্রতায় ব্যাকটেরিয়ার বংশবৃদ্ধি ও ছড়ানো ধীর হয়, কিন্তু তাপমাত্রা ৩০°C+ এ Xoo সক্রিয় থাকে।',
    bgUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1000&auto=format&fit=crop',
    icon: ThermometerSun,
    riskOptions: [
      { id: 1, text: 'উচ্চ ঝুঁকি। রোদ ব্যাকটেরিয়াকে শক্তিশালী করে।', correct: false, why: 'তীব্র রোদ ব্যাকটেরিয়াকে শক্তিশালী করে না; বরং শুষ্ক আবহাওয়া ছড়ানো কমায়।' },
      { id: 2, text: 'মাঝারি ঝুঁকি। রোদ ও উচ্চ তাপমাত্রায় রোগ কিছুটা নিয়ন্ত্রণে থাকতে পারে।', correct: true, why: 'সঠিক! কম আর্দ্রতা (RH < 70%) ও তীব্র রোদে ছড়ানো ধীর হয়, কিন্তু তাপমাত্রা ৩০°C+ হলে ব্যাকটেরিয়া বাঁচে থাকে। নিরীক্ষণ চালিয়ে যান। (Ref: IRRI)' },
      { id: 3, text: 'ঝুঁকি নেই। রোদ সব ব্যাকটেরিয়া মেরে ফেলে।', correct: false, why: 'রোদ সব ব্যাকটেরিয়া মেরে ফেলে না; Xoo পাতার ভেতরে বাঁচে থাকে এবং আর্দ্রতা বাড়লে আবার সক্রিয় হয়।' },
    ]
  },
  {
    type: 'windy',
    title: 'ঝড়ো হাওয়া (Strong Wind / Storm)',
    desc: 'বাতাসের গতিবেগ ২০+ কিমি/ঘণ্টা, ধানের গাছগুলো একে অপরের সাথে ঘষা খাচ্ছে।',
    impact: 'বাতাসে গাছের পাতায় ক্ষত তৈরি হয়, যা দিয়ে ব্যাকটেরিয়া সহজেই ভেতরে প্রবেশ করে। বাতাস ছিয়ে নেওয়া বৃষ্টির ছাঁটাও দূর পর্যন্ত নিয়ে যায়।',
    bgUrl: 'https://images.unsplash.com/photo-1496450681664-3df85efbd29f?q=80&w=1000&auto=format&fit=crop',
    icon: Wind,
    riskOptions: [
      { id: 1, text: 'ঝুঁকি কম। বাতাস ব্যাকটেরিয়াকে উড়িয়ে নিয়ে যাবে।', correct: false, why: 'বাতাস ব্যাকটেরিয়াকে উড়িয়ে নিয়ে যায় না; বরং পাতা ক্ষত করে রোগ প্রবেশের পথ খোলে এবং ছিয়ে নেওয়া পানিতে ব্যাকটেরিয়া দূর ছড়ায়।' },
      { id: 2, text: 'উচ্চ ঝুঁকি! বাতাসের ঘর্ষণে পাতায় ক্ষত তৈরি হয় এবং রোগ দ্রুত ছড়ায়।', correct: true, why: 'সঠিক! বাতাসের যান্ত্রিক ঘর্ষণে পাতার প্রাকৃতিক রন্ধ্র ও ক্ষত তৈরি হয়, যেখানէ Xoo প্রবেশ করে। উষ্ণকালীন ঝড় (Kalboishakhi) সময় এ ঝুঁকি সর্বোচ্চ। (Ref: CABI, IRRI)' },
      { id: 3, text: 'মাঝারি ঝুঁকি। বাতাস শুধু ধুলোবালি ছড়ায়।', correct: false, why: 'বাতাস শুধু ধুলোবালি ছড়ায় না; এটি রোগজীবাণুর বহনকারী এবং পাতা ক্ষতির কারণ।' },
    ]
  },
  {
    type: 'foggy',
    title: 'ঘন কুয়াশা (Dense Fog / High Humidity)',
    desc: 'সকাল থেকে দুপুর পর্যন্ত ঘন কুয়াশা এবং পাতায় শিশির জমে আছে (RH > 90%)।',
    impact: 'অতিরিক্ত আর্দ্রতা ও শিশিরবিন্দু ব্যাকটেরিয়ার বংশবৃদ্ধির জন্য আদর্শ পরিবেশ। সERIAL আর্দ্রতা ১২+ ঘণ্টা থাকলে সংক্রমণ বড় হয়।',
    bgUrl: 'https://images.unsplash.com/photo-1485236715598-c8879a198911?q=80&w=1000&auto=format&fit=crop',
    icon: CloudSun,
    riskOptions: [
      { id: 1, text: 'উচ্চ ঝুঁকি! কুয়াশা ও শিশির ব্যাকটেরিয়া ছড়ানোর জন্য খুবই অনুকূল।', correct: true, why: 'সঠিক! দীর্ঘ süre পাতা গিয়া থাকা (leaf wetness > 12 hrs) Xoo-র সংক্রমণ ও বংশবৃদ্ধির জন্য আদর্শ। শীতকাল/বর্ষার মধ্যকালে এ ঝুঁকি বড়। (Ref: IRRI, CABI)' },
      { id: 2, text: 'ঝুঁকি নেই। কুয়াশা ব্যাকটেরিয়াকে ঢেকে রাখে।', correct: false, why: 'কুয়াশা ব্যাকটেরিয়াকে ঢেকে রাখে না; বরং আর্দ্রতা বাড়িয়ে সংক্রমণ বাড়ায়।' },
      { id: 3, text: 'মাঝারি ঝুঁকি। শুধু কুয়াশায় কিছু হয় না।', correct: false, why: 'কুয়াশা অল্প সময় থাকলে ঝুঁকি কম, কিন্তু দীর্ঘ süre থাকলে_HIGH risk। এখানে সকাল-দুপুর পোরা কুয়াশা = HIGH risk।' },
    ]
  }
];

function PhaseThink({ onComplete, readAloud, soundEnabled, score, hintsUsed, onUseHint, onUnlockAchievement, difficulty }: { onComplete: (f: string) => void; readAloud: boolean; soundEnabled: boolean; score: number; hintsUsed: number; onUseHint: () => void; onUnlockAchievement: (id: string) => void; difficulty: Difficulty }) {
  const [selectedRisk, setSelectedRisk] = useState<number | null>(null);
  const [mistakeMade, setMistakeMade] = useState(false);
  const [scenario] = useState<WeatherScenario>(() => {
    return WEATHER_SCENARIOS[Math.floor(Math.random() * WEATHER_SCENARIOS.length)];
  });

  const handleRiskSelect = (option: { id: number, correct: boolean }) => {
    setSelectedRisk(option.id);
    if (option.correct) {
      playSound('success', soundEnabled);
      if (!mistakeMade) onUnlockAchievement('risk_analyst');
    } else {
      playSound('error', soundEnabled);
      setMistakeMade(true);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 max-w-5xl mx-auto relative">
      <div className="absolute inset-0 -z-10 rounded-[3rem] overflow-hidden bg-slate-900">
        <motion.div 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          className="absolute inset-0 opacity-40 bg-cover bg-center"
          style={{ backgroundImage: 'url("' + scenario.bgUrl + '")' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 via-slate-900/80 to-slate-950" />
        
        {scenario.type === 'rainy' && (
          <div className="absolute inset-0 bg-white/30 animate-lightning pointer-events-none z-10" />
        )}

        {(scenario.type === 'windy' || scenario.type === 'foggy') && (
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <Cloud className="absolute top-10 left-[-10%] text-white w-40 h-40 animate-cloud" />
            <Cloud className="absolute top-40 left-[-20%] text-white w-60 h-60 animate-cloud" style={{ animationDelay: '-20s', animationDuration: '70s' }} />
          </div>
        )}

        {scenario.type === 'rainy' && Array.from({ length: 60 }).map((_, i) => (
          <div 
            key={i} 
            className="rain-drop" 
            style={{ 
              left: Math.random() * 100 + "%", 
              animationDelay: Math.random() * 2 + "s",
              opacity: Math.random() * 0.5,
              height: (20 + Math.random() * 30) + "px"
            }} 
          />
        ))}

        {scenario.type === 'foggy' && Array.from({ length: 8 }).map((_, i) => (
          <div 
            key={i} 
            className="fog-layer w-[200%] h-full top-0" 
            style={{ 
              top: (i * 15) + "%",
              animationDelay: (i * 2) + "s",
              animationDuration: (20 + i * 5) + "s",
              opacity: 0.4 + Math.random() * 0.4
            }} 
          />
        ))}

        {scenario.type === 'windy' && (
          <div className="absolute inset-0 wind-effect opacity-30 bg-white/5 pointer-events-none z-10" />
        )}

        {scenario.type === 'sunny' && (
          <div className="absolute inset-0 bg-yellow-400/10 animate-pulse-soft pointer-events-none z-10" />
        )}
      </div>

      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-3xl font-black text-emerald-900 flex items-center gap-3 italic">
            <scenario.icon className="w-10 h-10 text-emerald-600" /> {CABI_TERMS.think}
          </h2>
          <HintButton 
            hint="বৃষ্টি ও কুয়াশা আর্দ্রতা বাড়ায় — ব্যাকটেরিয়া অতিশ্রুৎহালভাবে ছড়ায়। বাতাস পাতায় ক্ষত করে রোগ প্রবেশের পথ খোলে। অতিরিক্ত ইউরিয়া গাছকে রোগের উপయোজ্য করে তোলে।" 
            onUse={onUseHint} 
            score={score} 
            soundEnabled={soundEnabled} 
            phase="think"
            context={AI_PHASE_CONTEXT.think}
            difficulty={difficulty}
            hintsUsed={hintsUsed}
          />
        </div>
        <AvatarDialog 
          text={"আবহাওয়া বুলেটিন: " + scenario.title + " — " + scenario.desc + " " + scenario.impact + " গত সপ্তাহে আমি অতিরিক্ত ইউরিয়া দিয়েছিলাম, যা গাছের কোষের দেয়াল নরম করে রোগজীবাণুর লালচ বাড়িয়েছে। এখন আপনার মতে এই অবস্থায় রোগের ব্লাস্ট বা মহামারীর ঝুঁকি কতটুকু? সঠিক বিশ্লেষণ করুন, একertas সিদ্ধান্তে ফসল বাঁচবে।"} 
          autoRead={readAloud}
          mood={scenario.type === 'sunny' ? 'thinking' : 'sad'} 
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-blue-900/40 backdrop-blur-xl p-6 rounded-[2rem] border border-blue-400/30 flex items-start gap-5 shadow-2xl"
        >
          <div className="bg-blue-500 text-white p-4 rounded-2xl shadow-lg"><scenario.icon className="w-8 h-8" /></div>
          <div>
            <h3 className="font-black text-xl text-blue-100 mb-2 italic">{scenario.title}</h3>
            <p className="text-blue-200 font-medium leading-relaxed">{scenario.desc} {scenario.impact}</p>
          </div>
        </motion.div>
        
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-amber-900/40 backdrop-blur-xl p-6 rounded-[2rem] border border-amber-400/30 flex items-start gap-5 shadow-2xl"
        >
          <div className="bg-amber-500 text-white p-4 rounded-2xl shadow-lg"><FlaskConical className="w-8 h-8" /></div>
          <div>
            <h3 className="font-black text-xl text-amber-100 mb-2 italic">সাম্প্রতিক শস্য কার্য</h3>
            <p className="text-amber-200 font-medium leading-relaxed">গত সপ্তাহে জমিতে অতিরিক্ত ইউরিয়া সার প্রয়োগ করা হয়েছে। এটি গাছকে নরম ও রোগপ্রবণ করে তোলে — ব্যাকটেরিয়ার প্রিয় পরিবেশ তৈরি করেছে।</p>
          </div>
        </motion.div>
      </div>

      <div className="glass-panel p-8 rounded-[2.5rem] shadow-2xl">
        <h3 className="font-black text-2xl text-slate-800 mb-6 italic">আপনার ঝুঁকি বিশ্লেষণ কী?</h3>
        <div className="grid gap-4">
          {scenario.riskOptions.map((option) => {
            const isSelected = selectedRisk === option.id;
            const isCorrect = option.correct;
            const btnBase = "w-full text-left p-6 rounded-2xl border-4 transition-all flex items-center gap-6 group active:scale-[0.98]";
            const btnClass = isSelected
              ? (isCorrect ? "border-emerald-500 bg-emerald-50 shadow-xl scale-[1.02]" : "border-red-500 bg-red-50 shadow-xl scale-[1.02]")
              : "border-slate-100 hover:border-emerald-200 bg-white shadow-sm";
            const iconClass = isSelected
              ? (isCorrect ? "bg-emerald-500 text-white" : "bg-red-500 text-white")
              : "bg-slate-100 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600";
            const textClass = isSelected
              ? (isCorrect ? "text-emerald-900" : "text-red-900")
              : "text-slate-700";
            return (
            <button
              key={option.id}
              onClick={() => handleRiskSelect(option)}
              className={btnBase + " " + btnClass}
            >
              <div className={"p-4 rounded-xl transition-colors " + iconClass}>
                {isCorrect ? <ShieldCheck className="w-8 h-8" /> : (isSelected ? <AlertTriangle className="w-8 h-8" /> : <Activity className="w-8 h-8" />)}
              </div>
              <span className={"font-black text-xl " + textClass}>
                {option.text}
              </span>
            </button>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedRisk !== null && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-8 overflow-hidden">
              {scenario.riskOptions.find(o => o.id === selectedRisk)?.correct ? (
                <>
                  <div className="bg-emerald-600 text-white p-6 rounded-2xl shadow-lg flex items-start gap-4">
                    <ShieldCheck className="w-8 h-8 shrink-0" />
                    <p className="font-bold text-lg leading-snug">সঠিক বিশ্লেষণ! {scenario.riskOptions.find(o => o.id === selectedRisk)?.why}</p>
                  </div>
                  <button
                    onClick={() => onComplete("ঝুঁকি বিশ্লেষণ: " + scenario.title + " ও অতিরিক্ত ইউরিয়ার কারণে " + (scenario.type === 'sunny' ? 'মাঝারি' : 'উচ্চ') + " ঝুঁকি বিদ্যমান। এখন IPM সিদ্ধান্তের পালা।")}
                    className="w-full bg-slate-900 text-white font-black py-6 px-10 rounded-2xl shadow-2xl hover:bg-black transition-all flex justify-center items-center gap-4 text-2xl group"
                  >
                    সিদ্ধান্ত গ্রহণ ধাপে যান 
                    <ChevronRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
                  </button>
                </>
              ) : (
                <div className="bg-red-500 text-white p-6 rounded-2xl shadow-lg flex items-start gap-4">
                  <AlertTriangle className="w-8 h-8 shrink-0" />
                  <p className="font-bold text-lg leading-snug">{scenario.riskOptions.find(o => o.id === selectedRisk)?.why || 'ভুল বিশ্লেষণ। আবার চেষ্টা করুন।'}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function PhaseAct({ onComplete, readAloud, soundEnabled, score, hintsUsed, onUseHint, onUnlockAchievement, difficulty }: { onComplete: (f: string) => void; readAloud: boolean; soundEnabled: boolean; score: number; hintsUsed: number; onUseHint: () => void; onUnlockAchievement: (id: string) => void; difficulty: Difficulty }) {
  const [selectedAction, setSelectedAction] = useState<number | null>(null);
  const [mistakeMade, setMistakeMade] = useState(false);

  const getActions = (d: Difficulty) => {
    const base = [
      { 
        id: 1, 
        type: 'chemical', 
        label: 'রাসায়নিক দমন (Chemical)', 
        desc: 'দোকান থেকে কপার-ভিত্তিক ব্যাকটেরিসাইড বা অন্য রাসায়নিক কিনে স্প্রে করা।', 
        correct: false, 
        feedback: 'ভুল সিদ্ধান্ত! বাস্তবে BLB-র জন্য কোনো কার্যকর ব্যাকটেরিসাইড বাংলাদেশের অধিকাংশ দেশে নিবন্ধিত নেই। কপার যৌগ কেবল ছড়ানো কমাতে পারে, রোগ ভোগাতে পারে না। এটি খরচ বাড়ায়, মাটি-পানি দূষিত করে এবং উপকারী জীবনুকে মেরে ফেলে। (Ref: IRRI Rice KB, CABI Plantwise)', 
        icon: FlaskConical 
      },
      { 
        id: 2, 
        type: 'cultural', 
        label: 'সাংস্কৃতিক দমন (Cultural - IPM)', 
        desc: 'ইউরিয়া সার প্রয়োগ বন্ধ করা, জমির পানি বের করে দেওয়া এবং পটাশ সার প্রয়োগ করা।', 
        correct: true, 
        feedback: 'সঠিক সিদ্ধান্ত! BLB রোগে ইউরিয়া বন্ধ করা, জমি শুকিয়ে ফেলা এবং পটাশ প্রয়োগ — এই তিনটি সাংস্কৃতিক ব্যবস্থা সবচেয়ে কার্যকরী এবং টেকসই। এটি IPM-এর ভিত্তি। জিনতুবিশেষ: BRRI dhan28, 29, 58 ইত্যাদি রোগ প্রতিরোধক জাতও ব্যবহার করুন।', 
        icon: ShieldCheck 
      },
      { 
        id: 3, 
        type: 'biological', 
        label: 'জৈব দমন (Biological)', 
        desc: 'জমিতে উপকারী ব্যাকটেরিয়া (যেমন Pseudomonas fluorescens) বা ফাঙ্গাস ছেড়ে দেওয়া।', 
        correct: false, 
        feedback: 'জৈব নিয়ন্ত্রণ গবেষণা পর্যায়ে আশাজনক (Pseudomonas fluorescens), কিন্তু বাস্তবে তাত্ক্ষণিক রোগ রোধে সাংস্কৃতিক ব্যবস্থা প্রাধান্য পায়। প্রথমে পরিবেশ অনুকূল করুন।', 
        icon: Bug 
      },
    ];
    if (d === 'easy') return base;
    if (d === 'medium') return [
      ...base,
      { 
        id: 4, 
        type: 'herbal', 
        label: 'ভেষজ দমন (Herbal/Plant Extract)', 
        desc: 'নিম পাতার রস বা গোবর জ্বালানির পানি স্প্রে করা।', 
        correct: false, 
        feedback: 'দেশী পদ্ধতি সহায়ক হতে পারে, কিন্তু BLB-এর মতো ভাঙচুর রোগে কেবল এটিই যথেষ্ট নয়। বৈজ্ঞানিক ব্যবস্থার সাথে মিলিয়ে ব্যবহার করুন।', 
        icon: Leaf 
      },
    ];
    return [
      ...base,
      { 
        id: 4, 
        type: 'herbal', 
        label: 'ভেষজ দমন (Herbal/Plant Extract)', 
        desc: 'নিম পাতার রস বা গোবর জ্বালানির পানি স্প্রে করা।', 
        correct: false, 
        feedback: 'দেশী পদ্ধতি সহায়ক হতে পারে, কিন্তু BLB-এর মতো ভাঙচুর রোগে কেবল এটিই যথেষ্ট নয়। বৈজ্ঞানিক ব্যবস্থার সাথে মিলিয়ে ব্যবহার করুন।', 
        icon: Leaf 
      },
      { 
        id: 5, 
        type: 'mechanical', 
        label: 'যান্ত্রিক দমন (Mechanical)', 
        desc: 'আক্রান্ত পাতাগুলো কেটে আনে জালিয়ে দেওয়া।', 
        correct: false, 
        feedback: 'আক্রান্ত পাতা সরিয়ে ফেলা পরিচ্ছন্নতা বজায় রাখতে সাহায্য করে, কিন্তু গুচ্ছের মূল gisa রোগজীবাণু থাকলে রোগ ফিরে আসবে। একক সমাধান নয়।', 
        icon: Hand 
      },
    ];
  };

  const actions = getActions(difficulty);

  const handleActionSelect = (action: typeof actions[0]) => {
    setSelectedAction(action.id);
    if (action.correct) {
      playSound('success', soundEnabled);
      if (!mistakeMade) onUnlockAchievement('ipm_strategist');
    } else {
      playSound('error', soundEnabled);
      setMistakeMade(true);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 1.1 }} className="space-y-6 max-w-5xl mx-auto">
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-3xl font-black text-emerald-900 flex items-center gap-3 italic">
            <ShieldCheck className="w-10 h-10 text-emerald-600" /> {CABI_TERMS.act}
          </h2>
          <HintButton 
            hint="IPM-এ রাসায়নিক সবশেষে। আগে সাংস্কৃতিক: ইউরিয়া বন্ধ, জমি শুকানো, পটাশ দিন। ব্যাকটেরিয়া শুষ্ক ও পটাশ-সমৃদ্ধ মাটিতে বাঁচে না। কপার যৌগ কেবল ছড়ানো কমাতে পারে, ভোগাতে পারে না। (Ref: IRRI/CABI)" 
            onUse={onUseHint} 
            score={score} 
            soundEnabled={soundEnabled} 
            phase="act"
            context={AI_PHASE_CONTEXT.act}
            difficulty={difficulty}
            hintsUsed={hintsUsed}
          />
        </div>
        <AvatarDialog autoRead={readAloud} text="আপনার বিশ্লেষণে রোগ: BLB (ব্যাকটেরিয়া)। সিমুলেশনের নমুনা গুচ্ছের ৩৩%-এ লক্ষণ আছে—এটি incidence, ETL বা স্প্রে-সীমা নয়। ঝুঁকি: উচ্চ (বৃষ্টি + অতিরিক্ত ইউরিয়া)। এখন দোকানদার কপার-ভিত্তিক ব্যাকটেরিসাইড দিতে চাইছে। আমার পক্ষে প্রমাণভিত্তিক ও নিরাপদ সিদ্ধান্ত নিন।" mood="thinking" />
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 flex flex-col justify-end gap-3 h-full min-h-[400px] p-8 bg-slate-950 rounded-[2.5rem] shadow-2xl border border-white/10 relative overflow-hidden group">
          <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center group-hover:scale-110 transition-transform duration-1000" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
          
          <div className="relative z-10 space-y-2">
            <motion.div 
              initial={{ x: -50, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              transition={{ delay: 0.2 }} 
              className="bg-red-500/90 text-white text-center py-3 rounded-t-2xl font-black text-xs border-b-2 border-white/20 shadow-lg"
            >
              রাসায়নিক (Chemical) — সর্বশেষ উপায়
            </motion.div>
            <motion.div 
              initial={{ x: -50, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              transition={{ delay: 0.3 }} 
              className="bg-orange-500/90 text-white text-center py-4 font-black text-xs border-b-2 border-white/20 mx-3 shadow-lg"
            >
              জৈব (Biological) — সহায়ক
            </motion.div>
            <motion.div 
              initial={{ x: -50, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              transition={{ delay: 0.4 }} 
              className="bg-amber-500/90 text-white text-center py-6 font-black text-xs border-b-2 border-white/20 mx-6 shadow-lg"
            >
              যান্ত্রিক (Mechanical) — পরিচ্ছন্নতা
            </motion.div>
            <motion.div 
              initial={{ x: -50, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              transition={{ delay: 0.5 }} 
              className="bg-emerald-500 text-white text-center py-12 rounded-b-2xl font-black text-xl mx-9 shadow-[0_0_40px_rgba(16,185,129,0.5)] border-2 border-emerald-400/50"
            >
              সাংস্কৃতিক (Cultural) — ভিত্তি
            </motion.div>
          </div>
          
          <div className="text-center text-[10px] text-slate-500 mt-6 font-black uppercase tracking-[0.3em] z-10">IPM পিরামিড (ভিত্তি থেকে শুরু করুন)</div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <h3 className="font-black text-2xl text-slate-800 italic mb-4">আপনার চূড়ান্ত পরামর্শ কী? (IPM প্রিন্সিপল মনে রাখুন)</h3>
          {actions.map((action) => {
            const isSelected = selectedAction === action.id;
            const isCorrect = action.correct;
            const btnClass = isSelected
              ? isCorrect
                ? 'border-emerald-500 bg-emerald-50 shadow-xl scale-[1.02]'
                : 'border-red-500 bg-red-50 shadow-xl scale-[1.02]'
              : 'border-slate-100 bg-white hover:border-emerald-200 shadow-sm';
            const baseClass = 'w-full text-left p-6 rounded-[2rem] border-4 transition-all flex items-center gap-6 group relative overflow-hidden';
            const fullClass = baseClass + ' ' + btnClass;
            const iconClass = selectedAction === action.id
              ? (action.correct ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white')
              : 'bg-slate-100 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-600';
            const iconFullClass = 'p-4 rounded-2xl transition-colors ' + iconClass;
            return (
            <button
              key={action.id}
              onClick={() => handleActionSelect(action)}
              className={fullClass}
            >
              <div className={iconFullClass}>
                <action.icon className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <div className="font-black text-xl text-slate-800">{action.label}</div>
                <div className="text-slate-500 font-medium leading-relaxed">{action.desc}</div>
              </div>
              
              {selectedAction === action.id && action.correct && (
                <div className="absolute right-6 top-1/2 -translate-y-1/2 animate-stamp">
                  <div className="border-4 border-emerald-500 text-emerald-500 font-black px-4 py-2 rounded-xl rotate-[-15deg] uppercase text-2xl tracking-tighter opacity-80">
                    অনুমোদিত
                  </div>
                </div>
              )}
            </button>
            );
          })}

          <AnimatePresence>
            {selectedAction && (() => {
              const selected = actions.find(a => a.id === selectedAction);
              const isCorrect = selected?.correct ?? false;
              const feedbackClass = isCorrect ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-red-500 text-white border-red-300';
              const feedbackFullClass = 'p-6 rounded-[1.5rem] shadow-lg flex items-start gap-4 border-l-8 ' + feedbackClass;
              return (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pt-4 space-y-4">
                  <div className={feedbackFullClass}>
                    {isCorrect ? <ShieldCheck className="w-8 h-8 shrink-0" /> : <AlertTriangle className="w-8 h-8 shrink-0" />}
                    <p className="font-bold text-lg leading-snug">{selected?.feedback}</p>
                  </div>
                  
                  {isCorrect && (
                    <button
                      onClick={() => onComplete("ব্যবস্থাপনা সিদ্ধান্ত: ইউরিয়া বন্ধ, জমি শুকানো এবং পটাশ প্রয়োগ — সাংস্কৃতিক IPM পদ্ধতিতে টেকসই সমাধান গৃহীত। প্রতিরোধক জাতও সুপারিশ করা হয়।")}
                      className="w-full bg-slate-900 text-white font-black py-6 px-10 rounded-2xl shadow-2xl hover:bg-black transition-all flex justify-center items-center gap-4 text-2xl group"
                    >
                      সিমুলেশন রিপোর্ট দেখুন 
                      <Activity className="w-8 h-8 group-hover:rotate-12 transition-transform" />
                    </button>
                  )}
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
function SummaryScreen({ state, onRestart, soundEnabled, onRateGame, userRating, onShare }: { state: GameState, onRestart: () => void; soundEnabled: boolean; onRateGame: () => void; userRating: RatingData | null; onShare: () => void }) {
  const [displayScore, setDisplayScore] = useState(0);
  const showConfetti = state.score >= 80 * DIFFICULTY_SETTINGS[state.difficulty].multiplier;

  useEffect(() => {
    playSound('complete', soundEnabled);
    const duration = 2000;
    const steps = 60;
    const increment = state.score / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= state.score) {
        setDisplayScore(state.score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [state.score]);

  const earnedBadges = ACHIEVEMENTS.filter(a => state.unlockedAchievements.includes(a.id));

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-panel rounded-[3rem] shadow-2xl overflow-hidden border-4 border-white/20 max-w-5xl mx-auto">
      <div className="bg-slate-950 p-12 text-center text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {/* Confetti Effect for High Scores (score >= 80) */}
          {showConfetti && (
            <>
              {Array.from({ length: 40 }).map((_, i) => {
                const confettiKey = 'confetti-' + i;
                const sizeClass = i % 4 === 0 ? 'w-3 h-3 rounded-full' : i % 4 === 1 ? 'w-2 h-6 rounded-sm' : i % 4 === 2 ? 'w-4 h-2 rounded-sm' : 'w-2 h-2 rounded-full';
                const colorClass = ['bg-emerald-400', 'bg-amber-400', 'bg-yellow-400', 'bg-lime-400', 'bg-green-300', 'bg-red-400', 'bg-blue-400'][i % 7];
                const confettiClass = 'absolute top-0 ' + sizeClass + ' ' + colorClass;
                const leftStyle = { left: (Math.random() * 100) + '%' };
                return (
                <motion.div
                  key={confettiKey}
                  initial={{ y: -20, opacity: 1 }}
                  animate={{
                    y: [0, 600],
                    x: [0, (Math.random() - 0.5) * 300],
                    opacity: [1, 1, 0],
                    rotate: [0, Math.random() * 720]
                  }}
                  transition={{
                    duration: 2 + Math.random() * 3,
                    repeat: Infinity,
                    delay: Math.random() * 3
                  }}
                  className={confettiClass}
                  style={leftStyle}
                />
                );
              })}
            </>
          )}
          {Array.from({ length: 20 }).map((_, i) => {
            const colorClass = i % 2 === 0 ? 'bg-emerald-400' : 'bg-amber-400';
            const confettiClass = 'absolute top-0 w-3 h-3 rounded-sm ' + colorClass;
            const leftStyle = { left: (Math.random() * 100) + '%' };
            return (
            <motion.div
              key={i}
              initial={{ y: -20, opacity: 0 }}
              animate={{ 
                y: [0, 600], 
                x: [0, (Math.random() - 0.5) * 400],
                opacity: [0, 1, 0],
                rotate: [0, 720]
              }}
              transition={{ 
                duration: 2 + Math.random() * 3, 
                repeat: Infinity, 
                delay: Math.random() * 2 
              }}
              className={confettiClass}
              style={leftStyle}
            />
            );
          })}
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-emerald-500/30 blur-3xl rounded-full animate-pulse" />
            <FarmerAvatar className="w-32 h-32 relative z-10" mood="happy" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 italic tracking-tight">মিশন সফল!</h1>
          <p className="text-emerald-200 text-xl md:text-2xl font-medium max-w-2xl leading-relaxed">আপনার সঠিক ও বিজ্ঞানভিত্তিক পরামর্শে আমার ধানক্ষেত রক্ষা পেয়েছে। আপনি একজন সত্যিকারের স্মার্ট কৃষি বিশেষজ্ঞ!</p>
        </div>
      </div>
      
      <div className="p-10 md:p-16">
        <div className="flex justify-center mb-16">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="bg-emerald-50 border-4 border-emerald-200 rounded-[3rem] p-12 text-center min-w-[320px] shadow-2xl relative"
          >
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest shadow-lg">
              চূড়ান্ত ফলাফল
            </div>
            <div className="text-sm text-emerald-600 font-black uppercase tracking-[0.2em] mb-2 opacity-60">আপনার দক্ষতা স্কোর</div>
            <div className="text-8xl font-black text-emerald-700 tabular-nums leading-none">
              {displayScore}<span className="text-3xl text-emerald-400">/{100 * DIFFICULTY_SETTINGS[state.difficulty].multiplier}</span>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-center -mt-8 mb-12">
          <button onClick={onShare} className="inline-flex items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-7 py-4 text-lg font-black text-white shadow-lg transition hover:bg-emerald-800 active:scale-95">
            <Share2 className="h-5 w-5" /> স্কোর ও দক্ষতার কার্ড শেয়ার করুন
          </button>
        </div>
        <section className="mb-14 rounded-3xl border-2 border-emerald-100 bg-emerald-50 p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h3 className="text-2xl font-black text-slate-900">খেলার পরে: দক্ষতার প্রমাণ</h3>
            <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">এই খেলায় পর্যবেক্ষিত</span>
          </div>
          <p className="text-sm text-slate-600 mb-5">গেমের কাজ ও অর্জনের ভিত্তিতে দেখানো হয়েছে; এটি পেশাগত সনদ বা বাস্তব মাঠের দক্ষতার নিশ্চয়তা নয়।</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {SKILL_AREAS.map((skill) => {
              const earned = state.unlockedAchievements.includes(skill.achievement);
              return <div key={skill.achievement} className={`rounded-2xl border p-4 ${earned ? 'border-emerald-300 bg-white' : 'border-slate-200 bg-slate-100'}`}>
                <div className="font-bold text-slate-800">{skill.label}</div>
                <div className={`mt-2 text-sm font-black ${earned ? 'text-emerald-700' : 'text-slate-500'}`}>{earned ? '✓ দেখিয়েছেন' : 'আরও অনুশীলন প্রয়োজন'}</div>
              </div>;
            })}
          </div>
        </section>

        <div className="space-y-10">
          <div className="flex items-center gap-4 border-b-4 border-slate-100 pb-4">
            <div className="bg-slate-100 p-3 rounded-2xl">
              <Search className="w-8 h-8 text-slate-600" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 italic">ডায়াগনস্টিক রিপোর্ট সারাংশ:</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {state.findings.map((finding, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex gap-5 items-start bg-white p-8 rounded-[2rem] border-2 border-slate-100 hover:border-emerald-200 hover:shadow-xl transition-all group"
              >
                <div className="bg-emerald-600 text-white w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black text-xl shadow-lg group-hover:rotate-12 transition-transform">
                  {idx + 1}
                </div>
                <p className="text-slate-700 font-bold text-lg leading-relaxed pt-1">{finding}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-16 bg-slate-950 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full -ml-32 -mb-32 blur-[100px]" />
          <div className="relative z-10 text-center space-y-4">
            <h4 className="font-black text-3xl italic">স্মার্ট কৃষকের মূলমন্ত্র</h4>
            <p className="text-emerald-400 text-2xl font-black italic tracking-tight">"আগে দেখি, পরে বুঝি; না মেপে ওষুধ নয়"</p>
            <div className="pt-6">
              <button 
                onClick={onRestart}
                className="bg-white text-slate-900 hover:bg-emerald-50 px-12 py-5 rounded-2xl font-black text-xl shadow-xl transition-all active:scale-95 flex items-center gap-3 mx-auto"
              >
                <RotateCcw className="w-6 h-6" /> পুনরায় শুরু করুন
              </button>
            </div>
          </div>
        </div>

        <div className="mt-20 space-y-10">
          <div className="flex items-center gap-4 border-b-4 border-slate-100 pb-4">
            <div className="bg-yellow-50 p-3 rounded-2xl">
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 italic">আপনার অর্জনসমূহ (Achievements):</h3>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {ACHIEVEMENTS.map((achievement, idx) => {
              const isUnlocked = state.unlockedAchievements.includes(achievement.id);
              const cardClass = isUnlocked
                ? 'p-8 rounded-[2.5rem] border-4 transition-all flex flex-col items-center text-center gap-6 relative group bg-white border-emerald-100 shadow-xl hover:shadow-2xl hover:-translate-y-2'
                : 'p-8 rounded-[2.5rem] border-4 transition-all flex flex-col items-center text-center gap-6 relative group bg-slate-50 border-slate-100 opacity-40 grayscale';
              const iconClass = isUnlocked
                ? 'p-6 rounded-[1.5rem] transition-all duration-500 bg-emerald-50 ' + achievement.color + ' group-hover:scale-110'
                : 'p-6 rounded-[1.5rem] transition-all duration-500 bg-slate-200 text-slate-400';
              const titleClass = isUnlocked ? 'font-black text-xl mb-2 text-slate-800' : 'font-black text-xl mb-2 text-slate-400';
              return (
                <motion.div 
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={cardClass}
                >
                  {isUnlocked && (
                    <div className="absolute top-4 right-4 text-emerald-500">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                  )}
                  <div className={iconClass}>
                    <achievement.icon className="w-12 h-12" />
                  </div>
                  <div>
                    <div className={titleClass}>{achievement.title}</div>
                    <div className="text-slate-500 font-medium leading-relaxed">{achievement.description}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="mt-12 text-center space-y-6">

          {/* Earned Badges Section */}
          {earnedBadges.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap justify-center gap-2 mb-4"
            >
              {earnedBadges.map((badge) => (
                <div 
                  key={badge.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-sm font-bold text-emerald-700"
                >
                  <badge.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{badge.title.split(' (')[0]}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* Rating Section */}
          {!userRating ? (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={onRateGame}
              className="bg-yellow-500 hover:bg-yellow-400 text-green-950 font-black py-6 px-12 rounded-full shadow-[0_15px_30px_-10px_rgba(250,204,21,0.5)] hover:shadow-[0_20px_40px_-10px_rgba(250,204,21,0.6)] transition-all inline-flex items-center gap-4 text-xl active:scale-95 animate-pulse-soft"
            >
              <Star className="w-6 h-6" /> গেম রেট করুন
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 border-2 border-green-200 rounded-[2rem] p-6 inline-flex items-center gap-4"
            >
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const starClass = star <= userRating.overall ? 'w-6 h-6 fill-yellow-400 text-yellow-400' : 'w-6 h-6 text-gray-300';
                  return (
                    <Star key={star} className={starClass} />
                  );
                })}
              </div>
              <span className="text-green-800 font-bold">আপনার রেটিং: {userRating.overall}/5</span>
            </motion.div>
          )}

          <button
            onClick={onRestart}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-6 px-12 rounded-full shadow-[0_15px_30px_-10px_rgba(16,185,129,0.5)] hover:shadow-[0_20px_40px_-10px_rgba(16,185,129,0.6)] transition-all inline-flex items-center gap-4 text-xl active:scale-95"
          >
            <RotateCcw className="w-6 h-6" /> নতুন সিমুলেশন শুরু করুন
          </button>
        </div>

      </div>
    </motion.div>
  );
}

