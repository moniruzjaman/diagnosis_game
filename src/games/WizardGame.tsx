/**
 * src/games/WizardGame.tsx — ফসল ডাক্তার উইজার্ড (Crop Doctor Wizard).
 *
 * A multi-crop differential-diagnosis practice game adapted from the CABI
 * Plantwise Diagnostic Field Guide (Bangla) cause database. Each case walks
 * the guide's wizard question types — symptom → affected part → field
 * distribution → likely cause group — then teaches the differential
 * verification advice (see src/games/wizard-data.ts for the source note).
 */
import { useMemo, useState } from 'react';
import * as motion from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, Lightbulb, RotateCcw, Share2, Stethoscope, Volume2, X } from 'lucide-react';
import type { AppLanguage } from '../i18n';
import { speakDevice, stopDeviceSpeech } from '../speech';
import { playSound } from '../sound';
import {
  buildWizardSession, causeDef, distDef, partDef, symptomDef,
  WIZARD_SCORE,
  type CauseId, type DistId, type PartId, type SymptomId, type WizardCase,
} from './wizard-data';
import { SymptomPhoto } from '../arcade/SymptomPhoto';
import { photoGroupForWizardCause, randomPhotoOfGroup, type SymptomPhoto as HandbookPhoto } from '../arcade/symptom-photos';

interface Props {
  language: AppLanguage;
  soundEnabled: boolean;
  readAloud: boolean;
  onBack: () => void;
  onShareResult?: (score: number, maxScore: number) => void;
  onComplete?: (score: number, maxScore: number) => void;
}

type Step = 'intro' | 'symptoms' | 'part' | 'distribution' | 'diagnosis' | 'feedback' | 'summary';

interface CaseScore {
  symptomPoints: number;
  partPoints: number;
  distPoints: number;
  diagnosisPoints: number;
}

const TOTAL_ROUNDS = 5;

export default function WizardGame({ language, soundEnabled, readAloud, onBack, onShareResult, onComplete }: Props) {
  const bn = language === 'bn';
  const t = (bnText: string, enText: string) => (bn ? bnText : enText);
  const say = (text: string) => { if (readAloud) speakDevice(text, bn ? 'bn-BD' : 'en-US'); };

  const [cases, setCases] = useState<WizardCase[]>(() => buildWizardSession(TOTAL_ROUNDS));
  const [caseIndex, setCaseIndex] = useState(0);
  const [step, setStep] = useState<Step>('intro');
  const [selectedSymptoms, setSelectedSymptoms] = useState<SymptomId[]>([]);
  const [selectedPart, setSelectedPart] = useState<PartId | null>(null);
  const [selectedDist, setSelectedDist] = useState<DistId | null>(null);
  const [selectedCause, setSelectedCause] = useState<CauseId | null>(null);
  const [lastAnswer, setLastAnswer] = useState<'correct' | 'wrong' | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [caseScore, setCaseScore] = useState<CaseScore | null>(null);
  const [copied, setCopied] = useState(false);

  const currentCase = cases[caseIndex];
  const tpl = currentCase?.template;
  const maxSymptomPoints = (tpl?.symptoms.length ?? 0) * WIZARD_SCORE.symptom;
  const caseMax = maxSymptomPoints + WIZARD_SCORE.part + WIZARD_SCORE.distribution + WIZARD_SCORE.diagnosis;
  const maxScore = useMemo(() => cases.reduce((sum, c) => sum + (c.template.symptoms.length * WIZARD_SCORE.symptom + WIZARD_SCORE.part + WIZARD_SCORE.distribution + WIZARD_SCORE.diagnosis), 0), [cases]);

  // --- real handbook photograph illustrating this case's cause group ----
  // Picked fresh per case; it is a representative photo OF THE CAUSE GROUP
  // from the appendix-5 visual handbook (not this exact synthetic case), and
  // is labelled as such — same honesty rule as the rest of the game.
  const feedbackPhoto = useMemo<HandbookPhoto | undefined>(() => {
    if (!tpl) return undefined;
    return randomPhotoOfGroup(photoGroupForWizardCause(tpl.cause));
  }, [tpl]);

  // --- field note text for the current case --------------------------------
  const fieldNote = useMemo(() => {
    if (!currentCase) return '';
    const c = currentCase;
    const lines = [
      `${c.crop.nameBn}-এর জমি (${c.crop.seasonBn})।`,
      ...c.template.symptoms.map((s) => symptomDef(s).noteBn + '।'),
      partDef(c.template.part).noteBn + '।',
      distDef(c.template.distribution).noteBn + '।',
    ];
    if (c.template.envBn) lines.push(c.template.envBn + '।');
    return lines.join(' ');
  }, [currentCase]);

  const announceNote = () => {
    if (readAloud) speakDevice(fieldNote, bn ? 'bn-BD' : 'en-US');
  };

  // --- answer handling ------------------------------------------------------
  const toggleSymptom = (id: SymptomId) => {
    playSound('click', soundEnabled);
    setSelectedSymptoms((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const submitSymptoms = () => {
    if (!tpl || selectedSymptoms.length === 0) return;
    const hits = selectedSymptoms.filter((s) => tpl.symptoms.includes(s)).length;
    const misses = selectedSymptoms.length - hits;
    const points = Math.max(0, hits * WIZARD_SCORE.symptom - misses * WIZARD_SCORE.symptomPenalty);
    setCaseScore({ symptomPoints: points, partPoints: 0, distPoints: 0, diagnosisPoints: 0 });
    setTotalScore((s) => s + points);
    const ok = misses === 0 && hits === tpl.symptoms.length;
    setLastAnswer(ok ? 'correct' : 'wrong');
    playSound(ok ? 'success' : 'error', soundEnabled);
    say(ok ? 'সঠিক লক্ষণ চিহ্নিত হয়েছে।' : 'কিছু লক্ষণ মিলেনি — পরের ধাপে খেয়াল রাখুন।');
  };

  const submitChoice = (kind: 'part' | 'distribution' | 'diagnosis', value: PartId | DistId | CauseId) => {
    if (!tpl) return;
    const correct =
      kind === 'part' ? value === tpl.part
        : kind === 'distribution' ? value === tpl.distribution
          : value === tpl.cause;
    const weight = kind === 'part' ? WIZARD_SCORE.part : kind === 'distribution' ? WIZARD_SCORE.distribution : WIZARD_SCORE.diagnosis;
    const points = correct ? weight : 0;
    setCaseScore((prev) => ({
      symptomPoints: prev?.symptomPoints ?? 0,
      partPoints: prev?.partPoints ?? (kind === 'part' ? points : 0),
      distPoints: prev?.distPoints ?? (kind === 'distribution' ? points : 0),
      diagnosisPoints: prev?.diagnosisPoints ?? (kind === 'diagnosis' ? points : 0),
    }));
    if (correct) setTotalScore((s) => s + points);
    setLastAnswer(correct ? 'correct' : 'wrong');
    playSound(correct ? 'success' : 'error', soundEnabled);
  };

  const advance = () => {
    playSound('click', soundEnabled);
    setLastAnswer(null);
    if (step === 'symptoms') { setStep('part'); return; }
    if (step === 'part') { setStep('distribution'); return; }
    if (step === 'distribution') { setStep('diagnosis'); return; }
    if (step === 'diagnosis') { setStep('feedback'); playSound('complete', soundEnabled); say(t('মামলার ব্যাখ্যা পড়ুন।', 'Read the case explanation.')); return; }
    if (step === 'feedback') {
      if (caseIndex + 1 < cases.length) {
        setCaseIndex((i) => i + 1);
        setSelectedSymptoms([]); setSelectedPart(null); setSelectedDist(null); setSelectedCause(null); setCaseScore(null);
        setStep('symptoms');
      } else {
        // The final case has already committed its points before feedback is advanced.
        onComplete?.(totalScore, maxScore);
        setStep('summary');
        playSound('complete', soundEnabled);
      }
    }
  };

  const restart = () => {
    playSound('click', soundEnabled);
    setCases(buildWizardSession(TOTAL_ROUNDS));
    setCaseIndex(0);
    setSelectedSymptoms([]); setSelectedPart(null); setSelectedDist(null); setSelectedCause(null);
    setLastAnswer(null); setTotalScore(0); setCaseScore(null);
    setStep('symptoms');
  };

  const shareRun = () => {
    const url = window.location.href;
    const text = bn
      ? `Agri Wisdom ফসল ডাক্তার উইজার্ড সম্পন্ন: ${totalScore}/${maxScore} পয়েন্ট (${Math.round((totalScore / Math.max(1, maxScore)) * 100)}%)। CABI ফিল্ড গাইডের ধাপে ধাপে রোগনির্ণয়ের অনুশীলন। খেলুন: ${url}`
      : `Agri Wisdom Crop Doctor Wizard complete: ${totalScore}/${maxScore} points (${Math.round((totalScore / Math.max(1, maxScore)) * 100)}%). Stepwise CABI field-guide diagnosis practice. Play: ${url}`;
    if (onShareResult) { onShareResult(totalScore, maxScore); return; }
    if (navigator.share) { void navigator.share({ title: bn ? 'ফসল ডাক্তার উইজার্ড' : 'Crop Doctor Wizard', text, url }).catch(() => {}); }
    else {
      navigator.clipboard?.writeText(text).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }).catch(() => {});
    }
  };

  // --- shared chip renderer ------------------------------------------------
  const Chip = ({ selected, onClick, icon, label, tone }: { selected: boolean; onClick: () => void; icon: string; label: string; tone?: 'danger' }) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl border-2 p-2.5 text-center text-xs font-bold leading-tight transition active:scale-95 ${
        tone === 'danger'
          ? 'border-red-400/60 bg-red-500/15 text-red-100'
          : selected
            ? 'border-yellow-400 bg-yellow-400/20 text-yellow-100 shadow-[0_0_0_3px_rgba(250,204,21,0.15)]'
            : 'border-white/15 bg-green-950/70 text-white/80 hover:border-yellow-400/50 hover:bg-green-900'}`}
    >
      <span className="text-xl leading-none">{icon}</span>
      <span>{label}</span>
      {selected && <CheckCircle2 className="h-3.5 w-3.5 text-yellow-300" />}
    </button>
  );

  // --- intro ----------------------------------------------------------------
  if (step === 'intro') {
    return (
      <div className="fixed inset-0 z-30 h-[100dvh] w-screen overflow-y-auto bg-gradient-to-b from-green-900 via-green-950 to-emerald-950">
        <div className="mx-auto max-w-2xl px-4 py-10">
          <button type="button" onClick={() => { playSound('click', soundEnabled); onBack(); }} className="inline-flex items-center gap-2 rounded-xl border border-yellow-300/30 bg-green-950/80 px-4 py-2 text-sm font-bold text-yellow-200 transition hover:bg-green-800">
            <ArrowLeft className="h-4 w-4" /> {t('সব গেমে ফিরুন', 'Back to all games')}
          </button>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-[2rem] border border-yellow-400/30 bg-green-900/60 p-6 shadow-xl sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.12em] text-yellow-200">
              <BookOpen className="h-4 w-4" /> {t('ফিল্ড গাইড অনুশীলন', 'Field guide practice')}
            </div>
            <h1 className="mt-4 flex items-center gap-3 text-3xl font-black leading-tight text-white">
              <span className="rounded-2xl bg-yellow-400 p-2.5 text-green-950"><Stethoscope className="h-7 w-7" /></span>
              {t('ফসল ডাক্তার উইজার্ড', 'Crop Doctor Wizard')}
            </h1>
            <p className="mt-3 text-sm leading-7 text-green-100/85">
              {t(
                'ধান ছাড়াও ১২টি ফসলের বাস্তব মাঠ-নোট পড়ে CABI ফিল্ড গাইডের ধাপে ধাপে রোগের কারণ আন্দাজ করুন — লক্ষণ চিনুন, আক্রান্ত অংশ ও মাঠের বিস্তার নির্ণয় করুন, তারপর সবচেয়ে সম্ভাব্য কারণ বাছুন। প্রতিটি উত্তরের পর ফিল্ড গাইডের যাচাই-পরামর্শ শিখুন।',
                'Read real field notes across 12 crops and work the CABI field-guide steps: identify symptoms, the affected plant part and the field distribution, then pick the most likely cause group. Every answer teaches the guide’s verification advice.'
              )}
            </p>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                ['১. লক্ষণ', 'Symptom'], ['২. অংশ', 'Part'], ['৩. বিস্তার', 'Distribution'], ['৪. কারণ', 'Cause'],
              ].map(([b, e], i) => (
                <li key={i} className="flex items-center gap-2 rounded-xl border border-white/10 bg-green-950/60 px-3 py-2 text-xs font-bold text-white/80">
                  <span className="rounded-lg bg-yellow-400/20 px-2 py-1 text-yellow-200">{bn ? b : e}</span>
                  <span className="text-white/55">{t('মাঠ-নোট থেকে চিহ্নিত করুন', 'extract from the field note')}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-xl border border-emerald-300/20 bg-emerald-500/10 p-3 text-[11px] leading-5 text-emerald-100/75">
              {t(
                'সূত্র: CABI Plantwise Diagnostic Field Guide (বাংলা) — moniruzjaman/diagnostic-field-guide থেকে শিক্ষামূলক রূপান্তর। এটি শেখার খেলা — বাস্তব রোগ নির্ণয় বা কীটনাশক সুপারিশ নয়; অনিশ্চিত ক্ষেত্রে স্থানীয় কৃষি সম্প্রসারণ কর্মীর পরামর্শ নিন।',
                'Source: CABI Plantwise Diagnostic Field Guide (Bangla), educational adaptation. Learning game only — not a field diagnosis or pesticide recommendation; consult local extension staff for real cases.'
              )}
            </p>
            <button type="button" onClick={() => { playSound('click', soundEnabled); setStep('symptoms'); say(fieldNote); }} className="mt-5 w-full rounded-xl bg-yellow-400 px-5 py-3.5 text-base font-black text-green-950 shadow-lg transition hover:bg-yellow-300 active:scale-95">
              {t('উইজার্ড শুরু করুন — ৫টি মামলা', 'Start the wizard — 5 cases')}
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  // --- summary ----------------------------------------------------------------
  if (step === 'summary') {
    const pct = Math.round((totalScore / Math.max(1, maxScore)) * 100);
    const verdict = pct >= 85 ? t('চমৎকার! ফিল্ড গাইডের পার্থক্যমূলক নির্ণয়ে আপনি দক্ষ।', 'Excellent differential diagnosis!')
      : pct >= 60 ? t('ভালো! আরও অনুশীলনে নির্ভুলতা বাড়বে।', 'Good — practice raises accuracy.')
        : t('মাঠ-নোট আবার পড়ে লক্ষণ-অংশ-বিস্তারের সম্পর্ক ঝালাই করুন।', 'Re-read field notes and retry.');
    return (
      <div className="fixed inset-0 z-30 h-[100dvh] w-screen overflow-y-auto bg-gradient-to-b from-green-900 via-green-950 to-emerald-950">
        <div className="mx-auto max-w-2xl px-4 py-10">
          <button type="button" onClick={() => { playSound('click', soundEnabled); onBack(); }} className="inline-flex items-center gap-2 rounded-xl border border-yellow-300/30 bg-green-950/80 px-4 py-2 text-sm font-bold text-yellow-200 transition hover:bg-green-800">
            <ArrowLeft className="h-4 w-4" /> {t('সব গেমে ফিরুন', 'Back to all games')}
          </button>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 rounded-[2rem] border border-yellow-400/40 bg-green-900/60 p-6 text-center shadow-xl sm:p-8">
            <div className="text-5xl">{pct >= 85 ? '🏆' : pct >= 60 ? '🎓' : '🌾'}</div>
            <h2 className="mt-3 text-2xl font-black text-yellow-300">{t('উইজার্ড সম্পন্ন!', 'Wizard complete!')}</h2>
            <p className="mt-2 text-lg font-black text-white">{totalScore}<span className="text-white/45">/{maxScore} {t('পয়েন্ট', 'points')}</span></p>
            <p className="mt-1 text-sm font-bold text-yellow-200">{pct}% {t('নির্ভুলতা', 'accuracy')}</p>
            <p className="mt-3 text-sm leading-6 text-white/75">{verdict}</p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold text-white/70 sm:grid-cols-4">
              {[[t('লক্ষণ চিনুন', 'Symptoms'), '🔍'], [t('অংশ নির্ণয়', 'Parts'), '🌱'], [t('বিস্তার পড়ুন', 'Distribution'), '📍'], [t('পার্থক্যমূলক কারণ', 'Differential'), '🧭']].map(([label, icon]) => (
                <span key={label} className="rounded-xl border border-white/10 bg-green-950/60 px-2 py-2">{icon} {label}</span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-black text-green-950 transition hover:bg-yellow-300">
                <RotateCcw className="h-4 w-4" /> {t('নতুন ৫ মামলা', 'New 5 cases')}
              </button>
              <button type="button" onClick={shareRun} className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-5 py-3 text-sm font-black text-emerald-100 transition hover:bg-emerald-500/30">
                {copied ? <CheckCircle2 className="h-4 w-4" /> : <Share2 className="h-4 w-4" />} {copied ? t('কপি হয়েছে', 'Copied') : t('ফলাফল শেয়ার', 'Share result')}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // --- play: current case -----------------------------------------------------
  const stepLabels: Record<Exclude<Step, 'intro' | 'summary' | 'feedback'>, string> = {
    symptoms: bn ? 'ধাপ ১/৪ — লক্ষণ' : 'Step 1/4 — Symptoms',
    part: bn ? 'ধাপ ২/৪ — আক্রান্ত অংশ' : 'Step 2/4 — Part',
    distribution: bn ? 'ধাপ ৩/৪ — মাঠের বিস্তার' : 'Step 3/4 — Distribution',
    diagnosis: bn ? 'ধাপ ৪/৪ — সম্ভাব্য কারণ' : 'Step 4/4 — Likely cause',
  };
  const cause = tpl ? causeDef(tpl.cause) : null;

  return (
    <div className="fixed inset-0 z-30 h-[100dvh] w-screen overflow-y-auto bg-gradient-to-b from-green-900 via-green-950 to-emerald-950">
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => { stopDeviceSpeech(); playSound('click', soundEnabled); onBack(); }} aria-label={t('সব গেমে ফিরুন', 'Back to all games')} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-300/30 bg-green-950/90 text-yellow-200 shadow-xl transition hover:bg-green-800">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <p className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1.5 text-xs font-black text-yellow-200">
            {bn ? `মামলা ${caseIndex + 1}/${cases.length}` : `Case ${caseIndex + 1}/${cases.length}`} · {t('স্কোর', 'score')} {totalScore}
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={`${caseIndex}-${step}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            {/* field note */}
            <section className="mt-4 rounded-2xl border-2 border-yellow-400/40 bg-green-900/70 p-4 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="shrink-0 rounded-xl bg-yellow-400/15 p-2.5 text-3xl">{currentCase.crop.icon}</div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.14em] text-yellow-300">{t('মাঠ-নোট', 'Field note')}</p>
                  <p className="mt-1 text-sm font-bold leading-6 text-white/90">{fieldNote}</p>
                </div>
                <button type="button" onClick={announceNote} aria-label={t('নোট পড়ে শোনান', 'Read the note aloud')} title={t('নোট পড়ে শোনান', 'Read the note aloud')} className="shrink-0 rounded-xl border border-white/15 bg-white/5 p-2 text-emerald-200 transition hover:bg-white/10">
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* step header */}
            <div className="mt-4 flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-yellow-300" />
              <h2 className="text-sm font-black text-white">{stepLabels[step as Exclude<Step, 'intro' | 'summary' | 'feedback'>]}</h2>
            </div>

            {/* STEP 1 — symptoms */}
            {step === 'symptoms' && (
              <>
                <p className="mt-1 text-xs text-white/60">{t('নোট অনুযায়ী যেসব লক্ষণ দেখা গেছে সবগুলো বাছুন:', 'Select every symptom described in the note:')}</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {currentCase.symptomOptions.map((s) => (
                    <Chip key={s} icon={symptomDef(s).icon} label={symptomDef(s).labelBn} selected={selectedSymptoms.includes(s)} onClick={() => toggleSymptom(s)} />
                  ))}
                </div>
                <button type="button" disabled={selectedSymptoms.length === 0} onClick={submitSymptoms} className="mt-4 w-full rounded-xl bg-yellow-400 px-4 py-3 text-sm font-black text-green-950 shadow-lg transition enabled:hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40">
                  {t('লক্ষণ নিশ্চিত করুন', 'Confirm symptoms')} ({selectedSymptoms.length})
                </button>
              </>
            )}

            {/* STEP 2 — part */}
            {step === 'part' && (
              <>
                <p className="mt-1 text-xs text-white/60">{t('কোন অংশে লক্ষণ সবচেয়ে বেশি?', 'Which part shows the symptoms most?')}</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {currentCase.partOptions.map((p) => (
                    <Chip key={p} icon={partDef(p).icon} label={partDef(p).labelBn} selected={selectedPart === p} onClick={() => { setSelectedPart(p); submitChoice('part', p); }} />
                  ))}
                </div>
              </>
            )}

            {/* STEP 3 — distribution */}
            {step === 'distribution' && (
              <>
                <p className="mt-1 text-xs text-white/60">{t('মাঠে সমস্যাটি কীভাবে ছড়িয়ে আছে?', 'How is the problem spread in the field?')}</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {currentCase.distOptions.map((d) => (
                    <Chip key={d} icon={distDef(d).icon} label={distDef(d).labelBn} selected={selectedDist === d} onClick={() => { setSelectedDist(d); submitChoice('distribution', d); }} />
                  ))}
                </div>
              </>
            )}

            {/* STEP 4 — diagnosis */}
            {step === 'diagnosis' && (
              <>
                <p className="mt-1 text-xs text-white/60">{t('সব প্রমাণ মিলিয়ে সবচেয়ে সম্ভাব্য কারণ-গোষ্ঠী বাছুন:', 'Weigh all the evidence and pick the most likely cause group:')}</p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentCase.causeOptions.map((c) => (
                    <Chip key={c} icon={causeDef(c).icon} label={bn ? causeDef(c).nameBn : causeDef(c).shortBn} selected={selectedCause === c} onClick={() => { setSelectedCause(c); submitChoice('diagnosis', c); }} />
                  ))}
                </div>
              </>
            )}

            {/* inline answer feedback */}
            {lastAnswer && step !== 'feedback' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-xl border-2 p-3.5 ${lastAnswer === 'correct' ? 'border-emerald-400/60 bg-emerald-500/15' : 'border-red-400/60 bg-red-500/15'}`}>
                <p className="text-sm font-black text-white">
                  {lastAnswer === 'correct' ? `✓ ${t('সঠিক!', 'Correct!')}` : `✗ ${t('মিলেনি — হিন্ট দেখুন।', 'Not quite — check the hint.')}`}
                </p>
                {lastAnswer === 'wrong' && (
                  <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-white/75">
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-300" />
                    {step === 'symptoms'
                      ? t('মাঠ-নোটে বর্ণিত লক্ষণগুলোই বাছুন; অতিরিক্ত নির্বাচনে পয়েন্ট কাটে।', 'Tick only the symptoms the field note describes; extra picks lose points.')
                      : step === 'part' ? t('নোটে কোন অংশের কথা বলা হয়েছে আবার পড়ুন।', 'Re-read which part the note mentions.')
                        : step === 'distribution' ? t('ছড়িয়ে থাকার ধরণ নোটের শেষাংশে বর্ণনা করা আছে।', 'The spread pattern is described near the end of the note.')
                          : t('লক্ষণ + অংশ + বিস্তার — তিনটি প্রমাণ মিলিয়ে ভাবুন।', 'Match symptom + part + distribution together.')}
                  </p>
                )}
                {step === 'symptoms' && caseScore && (
                  <p className="mt-1 text-xs font-bold text-yellow-200">+{caseScore.symptomPoints} {t('পয়েন্ট', 'points')}</p>
                )}
                <button type="button" onClick={advance} className="mt-3 w-full rounded-lg bg-yellow-400 px-4 py-2.5 text-sm font-black text-green-950 transition hover:bg-yellow-300">
                  {t('পরের ধাপ →', 'Next step →')}
                </button>
              </motion.div>
            )}

            {/* STEP 5 — case feedback (teaching payload from the field guide) */}
            {step === 'feedback' && cause && tpl && (
              <section className="mt-4 rounded-2xl border-2 border-emerald-400/50 bg-green-900/75 p-5 shadow-xl">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-base font-black text-yellow-300">
                    <span className="rounded-xl bg-emerald-400/15 p-2 text-xl">{cause.icon}</span> {cause.nameBn}
                  </h3>
                  <p className="rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs font-black text-yellow-200">
                    +{(caseScore?.symptomPoints ?? 0) + (caseScore?.partPoints ?? 0) + (caseScore?.distPoints ?? 0) + (caseScore?.diagnosisPoints ?? 0)}/{caseMax}
                  </p>
                </div>
                <p className="mt-3 rounded-xl bg-green-950/60 p-3 text-xs leading-6 text-white/85">
                  <b className="text-yellow-200">{t('মাঠের পড়া:', 'Field reasoning:')}</b> {tpl.reasonBn}
                </p>
                <p className="mt-2 rounded-xl bg-emerald-500/10 p-3 text-xs leading-6 text-emerald-50/90">
                  <b className="text-emerald-300">{t('যাচাই করুন:', 'Verify:')}</b> {cause.verifyBn}
                </p>
                {feedbackPhoto && (
                  <div className="mt-2 flex items-start gap-3 rounded-xl border border-emerald-300/20 bg-green-950/60 p-3">
                    <SymptomPhoto photo={feedbackPhoto} fallbackKind="healthy" className="h-24 w-24 shrink-0" showCitation={false} />
                    <div className="min-w-0 text-left">
                      <p className="text-[10px] font-black uppercase tracking-wide text-emerald-300">
                        {t('হ্যান্ডবুকের বাস্তব ছবি — এই কারণগোষ্ঠীর উদাহরণ', 'Real handbook photo — an example of this cause group')}
                      </p>
                      <p className="mt-1 text-xs font-bold leading-5 text-white/90">{feedbackPhoto.titleBn}</p>
                      <p className="mt-0.5 text-[11px] leading-5 text-white/65">{feedbackPhoto.captionBn}</p>
                    </div>
                  </div>
                )}
                <p className="mt-2 text-[11px] leading-5 text-white/60">{cause.aboutBn}</p>
                <button type="button" onClick={advance} className="mt-4 w-full rounded-xl bg-yellow-400 px-4 py-3 text-sm font-black text-green-950 shadow-lg transition hover:bg-yellow-300">
                  {caseIndex + 1 < cases.length ? t('পরের মামলা →', 'Next case →') : t('ফলাফল দেখুন →', 'See results →')}
                </button>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
