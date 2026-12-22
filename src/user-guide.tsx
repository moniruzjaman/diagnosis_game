/**
 * src/user-guide.tsx — ব্যবহার নির্দেশিকা (User Guide) for the KrishiAI Game Hub.
 *
 * Self-contained help layer: a floating guide button is visible on every page
 * (hub + all three games) and opens the full Bangla guide as a modal. Deep
 * links can pre-open a specific section via ?guide=<sectionId>.
 *
 * Mounted from src/main.tsx around <App /> so the game code itself stays
 * untouched.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { InstallButton } from './install-button';
import {
  ChevronRight, GraduationCap, HelpCircle, Lightbulb, MousePointerClick,
  Search, Share2, Sprout, Wheat, X,
} from 'lucide-react';

const BN_NUM = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮'];

interface GuideStep { title: string; detail: string; }
interface GuideSectionData {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  intro: string;
  steps: GuideStep[];
  tip: string;
}

export const GUIDE_SECTIONS: GuideSectionData[] = [
  {
    id: 'about',
    title: 'এই গেম হাব সম্পর্কে',
    subtitle: 'বাংলা কৃষি শেখা, মাঠ পর্যবেক্ষণ ও সিদ্ধান্ত অনুশীলন',
    icon: GraduationCap,
    intro: 'KrishiAI Game Hub হলো ধানভিত্তিক কৃষি শেখার তিনটি স্বতন্ত্র গেমের একটি প্রবেশদ্বার। এখানে বাস্তব মাঠের কাজকে নিরাপদ অনুশীলনে রূপ দেওয়া হয়েছে—লক্ষণ দেখা, তথ্য মিলিয়ে সমস্যা বোঝা, ক্ষতির মাত্রা বিবেচনা করা এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত নেওয়া।',
    steps: [
      { title: 'ধানের মাঠ গোয়েন্দা', detail: 'ছবি, দৃশ্যমান আলামত, লেখা ও অডিওর সাহায্যে রোগ-পোকার লক্ষণ পর্যবেক্ষণ ও তুলনা করুন।' },
      { title: 'ধানের ডাক্তার সিমুলেশন', detail: 'CABI-অনুপ্রাণিত পাঁচ ধাপে মাঠ পর্যবেক্ষণ, রোগ নির্ণয়, ক্ষতি পরিমাপ, ঝুঁকি বিশ্লেষণ এবং IPM সিদ্ধান্ত অনুশীলন করুন।' },
      { title: 'স্মার্ট কৃষক ৩.০', detail: 'ফসল ব্যবস্থাপনা, সম্পদ, সময় ও সম্ভাব্য ফলাফলের মধ্যে ভারসাম্য রেখে পরিস্থিতিভিত্তিক সিদ্ধান্ত নিন।' },
      { title: 'অগ্রগতি ও গোপনীয়তা', detail: 'গেমের স্কোর ও শেখার অগ্রগতি এই ডিভাইসের ব্রাউজারে সংরক্ষিত হয়। প্রোফাইল ঐচ্ছিক; গেম খেলতে অ্যাকাউন্ট বা লগইন দরকার নেই।' },
      { title: 'শেখার সীমা', detail: 'এগুলো শিক্ষামূলক সিমুলেশন—বাস্তব মাঠে রোগ নিশ্চিতকরণ বা কীটনাশক ব্যবহারের নির্দেশ নয়। বাস্তব সিদ্ধান্তে নমুনা পরীক্ষা, স্থানীয় DAE পরামর্শ এবং অনুমোদিত লেবেল অনুসরণ করুন।' },
    ],
    tip: 'ইন্টারনেট সংযোগে প্রথমবার অ্যাপ খুলে ইনস্টল করুন। অ্যাপের ডাউনলোড করা মূল ফাইল পরে অফলাইনে খুলতে পারে; AI, লাইভ তথ্য ও বাহ্যিক গেম কনটেন্টে ইন্টারনেট লাগতে পারে।',
  },
  {
    id: 'journey',
    title: 'ধানের ডাক্তার যাত্রা — গোয়েন্দা থেকে ডাক্তার',
    subtitle: '৩টি গেম মিলেই একটি পূর্ণ শেখার পথ',
    icon: GraduationCap,
    intro: 'তিনটি গেম আলাদা নয় — এগুলো একটি যাত্রার তিনটি ধাপ। প্রতিটি ধাপ শেষ করলে অগ্রগতি গেম হাবে সংরক্ষিত হয়, আর তিনটি ধাপ শেষ করলে অর্জিত হয় "ধানের ডাক্তার" খেতাব।',
    steps: [
      { title: 'ধাপ ১ • গোয়েন্দা — ধানের মাঠ গোয়েন্দা', detail: 'প্রথমে মাঠের দৃশ্যমান আলামত দেখে রোগ ও পোকা চিনতে শিখুন। কেস রিপোর্ট জমা দিলেই এই ধাপ সম্পন্ন হবে।' },
      { title: 'ধাপ ২ • নির্ণয় — ধানের ডাক্তার সিমুলেশন', detail: 'এবার CABI ৫-ধাপ প্রোটোকলে পূর্ণ রোগ নির্ণয় করুন — দেখা, বোঝা, মাপা, বিশ্লেষণ ও ব্যবস্থা। সারসংক্ষেপ পর্দায় পৌঁছালে ধাপ সম্পন্ন।' },
      { title: 'ধাপ ৩ • ব্যবস্থাপনা — স্মার্ট কৃষক ৩.০', detail: 'সবশেষে পুরো মৌসুমের ব্যবস্থাপনা ও বাজেটের সিদ্ধান্ত অনুশীলন করুন। ফলাফল পর্দায় পৌঁছালে ধাপ সম্পন্ন।' },
      { title: 'অগ্রগতি ও খেতাব', detail: 'গেম হাবের "ধানের ডাক্তার যাত্রা" কার্ডে প্রতিটি ধাপের সেরা স্কোর (XP) ও অগ্রগতি দেখা যায়। তিন ধাপ সম্পন্ন হলে সেখানেই ধানের ডাক্তার সার্টিফিকেট — সঙ্গে Facebook শেয়ার ও লিংক কপির সুবিধা।' },
    ],
    tip: 'অগ্রগতি আপনার ব্রাউজারেই (localStorage) সংরক্ষিত থাকে — কোনো লগইন লাগে না। একই ব্রাউজারে পরে এলেও অগ্রগতি দেখা যাবে।',
  },
  {
    id: 'quickstart',
    title: 'দ্রুত শুরু — কীভাবে খেলা শুরু করবেন',
    subtitle: 'প্রথমবার এসেছেন? মাত্র ৩ ধাপে শুরু করুন',
    icon: MousePointerClick,
    intro: 'গেম হাব থেকে যেকোনো গেম খেলা শুরু করা খুব সহজ। নিচের ধাপগুলো অনুসরণ করুন —',
    steps: [
      { title: 'পরের ধাপ শুরু করুন', detail: 'গেম হাবের শেখার পথে প্রস্তাবিত পরের ধাপটি দেখুন এবং "প্রথম অনুশীলন শুরু করুন" বা "পরের ধাপ" বোতাম চাপুন। চাইলে উপরের ট্যাব থেকেও যেকোনো গেমে যেতে পারবেন।' },
      { title: 'নির্দেশনা পড়ে খেলুন', detail: 'প্রতিটি গেম শুরুর আগেই দেখানো হয় কী করতে হবে। স্ক্রিনের নির্দেশনা অনুসরণ করে ধাপে ধাপে এগিয়ে যান।' },
      { title: 'স্কোর ও অ্যাচিভমেন্ট অর্জন করুন', detail: 'সঠিক সিদ্ধান্তে পয়েন্ট পাবেন। সিমুলেশন শেষে সারসংক্ষেপ, স্কোর ও অ্যাচিভমেন্ট দেখা যায়।' },
    ],
    tip: 'প্রথমবার এলে ছোট প্রোফাইল ফর্মে শুধু শেখার উপযোগী তথ্য দিন—লগইন বা যোগাযোগের তথ্য নয়। হেডারের "পড়ে শোনান" বোতামে ডিভাইসের বাংলা Text-to-Speech চালু/বন্ধ করুন; "এনসাইক্লোপিডিয়া" বোতামে CABI পরিভাষা ও রোগের তথ্য পাবেন।',
  },
  {
    id: 'diagnosis',
    title: 'গেম ১ — ধানের ডাক্তার সিমুলেশন',
    subtitle: 'CABI ৫-ধাপ প্রোটোকলের পূর্ণ অনুশীলন',
    icon: Wheat,
    intro: 'মাঠ পর্যবেক্ষণ থেকে IPM সিদ্ধান্ত পর্যন্ত — পাঁচটি ধাপে পাঁচটি পর্বে প্রতিটি ধাপ অনুশীলন করুন।',
    steps: [
      { title: '১. দেখুন (Observe)', detail: 'মাইনক্রাফট-স্টাইলের নতুন মাঠে কৃষক চরিত্রকে হাঁটান — WASD/তীর কী (মোবাইলে জয়স্টিক) দিয়ে ধানের সারির ফাঁকে, রোগাগ্রস্ত গাছের কাছে গিয়ে E বা “পরীক্ষা” বোতাম চেপে নমুনা সংগ্রহ করুন। কঠিনতা অনুযায়ী সহজে ৩টি, মাঝারিতে ৪টি ও কঠিনে ৫টি লক্ষণ লুকানো থাকে; পথে ব্যাঙ, আগাছা বা শামুকের ডিম পরীক্ষা করলে বাড়তি তথ্য মেলে।' },
      { title: '২. নির্ণয় (Diagnose)', detail: 'পাওয়া লক্ষণগুলো মিলিয়ে সঠিক রোগ বা সমস্যা বাছাই করুন।' },
      { title: '৩. পরিমাপ (Measure)', detail: 'মোট গোছার মধ্যে আক্রান্ত গোছা নির্বাচন করে ক্ষতির মাত্রা হিসাব করুন।' },
      { title: '৪. বিশ্লেষণ (Think)', detail: 'আবহাওয়া ও পরিবেশের ঝুঁকি মূল্যায়ন করে বুঝুন কোন অবস্থায় রোগ বাড়তে পারে।' },
      { title: '৫. সিদ্ধান্ত (Act)', detail: 'সমন্বিত বালাই ব্যবস্থাপনা (IPM) অনুযায়ী সঠিক ও টেকসই ব্যবস্থা বেছে নিন।' },
    ],
    tip: 'পয়েন্ট: প্রতি ধাপ শেষে ২০ পয়েন্ট, সবশেষে কঠিনতা-বোনাস (সহজ ×১, মাঝারি ×১.৫, কঠিন ×২)। হিন্ট নিলে পয়েন্ট কাটে — সহজ মানে ১০টি হিন্ট, মাঝারিতে ৫টি, কঠিনে মাত্র ২টি হিন্ট।',
  },
  {
    id: 'farmer',
    title: 'গেম ২ — স্মার্ট কৃষক ৩.০',
    subtitle: 'বাস্তব কৃষি ব্যবস্থাপনা সিমুলেশন',
    icon: Sprout,
    intro: 'বাস্তব কৃষি ব্যবস্থাপনার বিভিন্ন পরিস্থিতিতে সিদ্ধান্ত নিন এবং তার ফলাফল অনুশীলন করুন।',
    steps: [
      { title: 'দৃশ্যকল্প পড়ুন', detail: 'খেলা শুরুতে বাস্তব কৃষি পরিস্থিতি দেখানো হয়। ফসল, সমস্যা ও প্রেক্ষাপট ভালো করে পড়ুন।' },
      { title: 'সিদ্ধান্ত নিন', detail: 'প্রদত্ত বিকল্পগুলো থেকে আপনার ব্যবস্থাপনা সিদ্ধান্ত বাছাই করুন।' },
      { title: 'ফলাফল দেখুন ও শিখুন', detail: 'প্রতিটি সিদ্ধান্তের ফল দেখে বুঝুন কোন পদক্ষেপ কখন সঠিক — ভুল সিদ্ধান্তও শেখার অংশ।' },
    ],
    tip: 'একই দৃশ্যকল্প ভিন্ন সিদ্ধান্ত নিয়ে আবার খেললে ব্যবস্থাপনার তুলনা সহজে বোঝা যায়।',
  },
  {
    id: 'anything',
    title: 'গেম ৩ — ধানের মাঠ গোয়েন্দা',
    subtitle: 'আলামতভিত্তিক শেখা — দেখুন, পড়ুন, শুনুন',
    icon: Search,
    intro: 'ধানের রোগ ও পোকার দৃশ্যমান আলামত দেখে, পড়ে ও শুনে সমস্যা শনাক্ত করার অনুশীলন।',
    steps: [
      { title: 'আলামত দেখুন', detail: 'ধানের রোগ বা পোকার ছবি ও দৃশ্যমান আলামত সাবধানে পর্যবেক্ষণ করুন।' },
      { title: 'পড়ুন ও শুনুন', detail: 'আলামতের বর্ণনা পড়ুন; স্পিকার বোতামে অডিও শুনেও বর্ণনা নিতে পারেন।' },
      { title: 'শনাক্ত করুন ও সিদ্ধান্ত নিন', detail: 'পর্যবেক্ষণ মিলিয়ে সমস্যা চিনুন এবং পরবর্তী পদক্ষেপ বাছুন। উপরের প্রগ্রেস বারে অগ্রগতি দেখা যায়।' },
    ],
    tip: 'প্রতিটি কেস শেষে রিপোর্ট দেখে নিজের দুর্বল জায়গাগুলো চিহ্নিত করুন এবং এনসাইক্লোপিডিয়া থেকে বিস্তারিত পড়ুন।',
  },
  {
    id: 'share',
    title: 'শেয়ার ও গেম লিংক',
    subtitle: 'বন্ধু ও শিক্ষার্থীদের সাথে শেয়ার করুন',
    icon: Share2,
    intro: 'প্রতিটি গেমের নিজস্ব সরাসরি লিংক ও প্রিভিউ ছবি রয়েছে — সব প্ল্যাটফর্মে সুন্দর প্রিভিউসহ শেয়ার করুন।',
    steps: [
      { title: 'Facebook-এ শেয়ার', detail: 'গেম হাবের কার্ডে "Facebook-এ শেয়ার" বোতাম চাপলে সেই গেমের নিজস্ব প্রিভিউ ছবিসহ পোস্ট তৈরি হবে।' },
      { title: 'সরাসরি লিংক কপি করুন', detail: 'প্রতিটি গেমের সরাসরি লিংক আছে — /games/dhaner-daktar, /games/smart-farmer, /games/rice-diagnosis; কপি করে যেকোনো মেসেজিং অ্যাপে পাঠাতে পারেন।' },
      { title: 'সব প্ল্যাটফর্মে প্রিভিউ', detail: 'লিংক শেয়ার করলে Facebook, Messenger, WhatsApp, Telegram, LinkedIn ও X-এ গেমের প্রিভিউ কার্ড দেখা যাবে।' },
    ],
    tip: 'হাবের মূল ঠিকানা: moniruzjaman.github.io/diagnosis_game — এক লিংকেই সব গেম।',
  },
];

function GuideAccordion({ focusId, idPrefix = 'guide' }: { focusId?: string | null; idPrefix?: string }) {
  const [openId, setOpenId] = useState<string | null>('quickstart');

  useEffect(() => {
    if (focusId) {
      setOpenId(focusId);
      const el = document.getElementById(`${idPrefix}-section-${focusId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusId, idPrefix]);

  return (
    <div className="space-y-3">
      {GUIDE_SECTIONS.map((section) => {
        const isOpen = openId === section.id;
        return (
          <div
            key={section.id}
            id={`${idPrefix}-section-${section.id}`}
            className={`rounded-2xl border transition-colors ${isOpen ? 'border-yellow-400/40 bg-green-800/60' : 'border-green-300/15 bg-green-800/30'}`}
          >
            <button
              onClick={() => setOpenId(isOpen ? null : section.id)}
              className="w-full flex items-center gap-3 p-4 text-left"
              aria-expanded={isOpen}
            >
              <div className={`p-2 rounded-xl flex-shrink-0 ${isOpen ? 'bg-yellow-400 text-green-950' : 'bg-green-700 text-yellow-400'}`}>
                <section.icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-black text-white text-base sm:text-lg">{section.title}</div>
                <div className="text-xs font-bold text-yellow-300/90">{section.subtitle}</div>
              </div>
              <ChevronRight className={`w-5 h-5 text-yellow-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
            </button>
            {isOpen && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pb-4">
                <p className="text-sm text-white/75 leading-6 mb-4">{section.intro}</p>
                <div className="space-y-3">
                  {section.steps.map((step, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-yellow-400 text-green-950 font-black text-sm flex items-center justify-center mt-0.5">
                        {BN_NUM[i]}
                      </div>
                      <div>
                        <div className="font-bold text-yellow-200 text-sm">{step.title}</div>
                        <div className="text-sm text-white/70 leading-6">{step.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {section.tip && (
                  <div className="mt-4 flex gap-2 items-start rounded-xl border border-yellow-400/25 bg-yellow-400/10 p-3">
                    <Lightbulb className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs sm:text-sm text-yellow-100/90 leading-6">{section.tip}</p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * GuideShell — wraps the whole app, adds the floating guide button and modal.
 */
export function GuideShell({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);

  // Deep links such as /games?guide=diagnosis open the guide pre-focused.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('guide');
    const valid = requested && GUIDE_SECTIONS.some((s) => s.id === requested);
    if (valid) {
      setFocusId(requested);
      setIsOpen(true);
    }
  }, []);

  // Root path lands on the Game Hub (matches the shared preview card).
  // replaceState keeps the address bar honest; the synthetic popstate event
  // nudges the app's own route sync without touching its internals.
  useEffect(() => {
    const basePath = import.meta.env.BASE_URL;
    const baseRoot = basePath.endsWith('/') ? basePath : `${basePath}/`;
    if (window.location.pathname === '/' || window.location.pathname === '/index.html' || window.location.pathname === baseRoot || window.location.pathname === `${baseRoot}index.html`) {
      window.history.replaceState({}, '', `${baseRoot}games`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, []);

  const openGuide = useCallback((sectionId?: string) => {
    setFocusId(sectionId ?? null);
    setIsOpen(true);
  }, []);

  return (
    <>
      {children}

      <InstallButton />

      {/* Floating guide button — visible on every page */}
      <button
        onClick={() => openGuide()}
        title="ব্যবহার নির্দেশিকা দেখুন"
        className="floating-chrome fixed bottom-5 right-5 z-[150] flex items-center gap-2 rounded-full bg-yellow-500 px-5 py-3 font-black text-green-950 shadow-[0_8px_30px_rgba(250,204,21,0.45)] transition-transform hover:scale-105 active:scale-95 border-2 border-yellow-300"
      >
        <HelpCircle className="w-5 h-5" />
        <span>নির্দেশিকা</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-green-950/90 backdrop-blur-md"
            onClick={() => setIsOpen(false)}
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
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white italic">ব্যবহার নির্দেশিকা</h2>
                    <p className="text-xs font-bold text-yellow-400 uppercase tracking-widest">গেম হাবের সম্পূর্ণ গাইড</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-green-700 rounded-full transition-colors text-yellow-400 hover:text-white"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-8 h-8" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <GuideAccordion focusId={focusId} idPrefix="modal" />
                <div className="mt-5 rounded-2xl border border-green-300/20 bg-green-800/50 p-4 text-center">
                  <p className="text-xs sm:text-sm leading-6 text-white/70">
                    গেমগুলো অনুশীলন ও সচেতনতার জন্য। বাস্তব মাঠের রোগ নির্ণয় ও বালাই ব্যবস্থাপনায় স্থানীয় কৃষি সম্প্রসারণ অধিদপ্তরের পরামর্শ এবং নির্ভরযোগ্য নির্দেশিকা অনুসরণ করুন।
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
