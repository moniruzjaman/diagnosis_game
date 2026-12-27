#!/usr/bin/env node
/**
 * Generate route-specific social metadata for the hub and game deep links.
 * Every share preview deliberately uses the same Bangla-first hub artwork so
 * previews remain consistent regardless of the player's in-app language.
 */
import fs from 'node:fs';
import path from 'node:path';

const SITE = process.env.OG_SITE_URL || 'https://diagnosis-game.vercel.app';
const HUB_OG_VERSION = 'v9';
const dist = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(dist, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('build-route-meta: dist/index.html not found — run vite build first.');
  process.exit(1);
}
const base = fs.readFileSync(indexHtmlPath, 'utf8');

const HUB = {
  dir: 'games',
  title: 'কৃষি জ্ঞান, এবার খেলতে খেলতে! | Agri Wisdom গেম হাব',
  description: 'বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।',
  image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
  alt: 'Agri Wisdom কৃষি গেম হাব — রোগ নির্ণয়, পোকা শনাক্তকরণ, আইপিএম সিদ্ধান্ত, খামার ব্যবস্থাপনা ও ৩ডি কৃষি খেলা।',
  url: SITE + '/games',
};

const ROUTES = [
  {
    dir: 'games/dhaner-daktar',
    title: 'ধানের ডাক্তার সিমুলেশন | Agri Wisdom গেম হাব',
    description: 'ধানের রোগ নির্ণয়ের সম্পূর্ণ যাত্রা — মাঠ পর্যবেক্ষণ থেকে IPM সিদ্ধান্ত পর্যন্ত। CABI ৫-ধাপ প্রোটোকলের অনুশীলন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'ধানের ডাক্তার সিমুলেশন — পর্যবেক্ষণ, নির্ণয়, পরিমাপ, বিশ্লেষণ ও সিদ্ধান্তের অনুশীলন।',
    url: SITE + '/games/dhaner-daktar',
  },
  {
    dir: 'games/smart-farmer',
    title: 'স্মার্ট কৃষক ৩.০ | Agri Wisdom গেম হাব',
    description: 'ফসল, বালাই ও ঝুঁকি ব্যবস্থাপনার বাস্তব দৃশ্যকল্পে সিদ্ধান্ত নিন এবং তার ফলাফল অনুশীলন করুন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'স্মার্ট কৃষক ৩.০ — ফসল ও খামার ব্যবস্থাপনার সিদ্ধান্তভিত্তিক সিমুলেশন।',
    url: SITE + '/games/smart-farmer',
  },
  {
    dir: 'games/rice-diagnosis',
    title: 'ধানের মাঠ গোয়েন্দা | Agri Wisdom গেম হাব',
    description: 'ধানের রোগ ও পোকার দৃশ্যমান আলামত দেখুন, পড়ুন ও শুনুন — পর্যবেক্ষণভিত্তিক সিদ্ধান্ত নেওয়ার অনুশীলন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'ধানের মাঠ গোয়েন্দা — আলামত দেখে রোগ ও পোকা শনাক্তকরণ।',
    url: SITE + '/games/rice-diagnosis',
  },
  {
    dir: 'games/crop-doctor-wizard',
    title: 'ফসল ডাক্তার উইজার্ড | Agri Wisdom গেম হাব',
    description: '১২ ফসলের মাঠ-নোট পড়ে লক্ষণ, অংশ, বিস্তার ও সম্ভাব্য কারণ বাছুন — CABI ফিল্ড গাইডের ধাপে ধাপে পার্থক্যমূলক রোগনির্ণয়ের অনুশীলন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'ফসল ডাক্তার উইজার্ড — মাঠ-নোট থেকে লক্ষণ, অংশ, বিস্তার ও কারণ আন্দাজের ধাপে ধাপে অনুশীলন।',
    url: SITE + '/games/crop-doctor-wizard',
  },
  {
    dir: 'games/field-snake-3d',
    title: 'ফিল্ড স্নেক ৩ডি | Agri Wisdom গেম হাব',
    description: 'ধানক্ষেতের ৩ডি গ্রিডে স্বাস্থ্যকর উপাদান ও সেচ সংগ্রহ করুন, রোগের উৎস এড়িয়ে চলুন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'ফিল্ড স্নেক ৩ডি — স্বাস্থ্যকর উপাদান সংগ্রহ ও রোগের উৎস এড়ানোর অনুশীলন।',
    url: SITE + '/games/field-snake-3d',
  },
  {
    dir: 'games/disease-triangle',
    title: 'রোগের ত্রিভুজ ৩ডি | Agri Wisdom গেম হাব',
    description: 'হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক বুঝুন — কোন দিক ভাঙলে রোগ প্রতিরোধ করা যায় তা অনুশীলন করুন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'রোগের ত্রিভুজ ৩ডি — হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক।',
    url: SITE + '/games/disease-triangle',
  },
  {
    dir: 'games/broken-parts-3d',
    title: 'ভাঙা অংশ মেলান ৩ডি | Agri Wisdom গেম হাব',
    description: 'ভাসমান যন্ত্রাংশকে সঠিক আকৃতির সঙ্গে মিলিয়ে কৃষি যন্ত্রপাতি চেনার ৩ডি অনুশীলন।',
    image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
    alt: 'ভাঙা অংশ মেলান ৩ডি — কৃষি যন্ত্রপাতির অংশ শনাক্ত ও মিলানোর খেলা।',
    url: SITE + '/games/broken-parts-3d',
  },
];

function replaceExact(html, find, replacement, label) {
  if (!html.includes(find)) {
    throw new Error('build-route-meta: expected marker not found (' + label + ').');
  }
  return html.split(find).join(replacement);
}

function buildRoute(cfg) {
  let html = base;
  html = replaceExact(html, '<title>কৃষি জ্ঞান, এবার খেলতে খেলতে! | Agri Wisdom গেম হাব</title>', '<title>' + cfg.title + '</title>', 'title');
  html = replaceExact(html,
    'name="description" content="বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।"',
    'name="description" content="' + cfg.description + '"', 'meta description');
  html = replaceExact(html, 'content="কৃষি জ্ঞান, এবার খেলতে খেলতে! | Agri Wisdom গেম হাব"', 'content="' + cfg.title + '"', 'social title');
  html = replaceExact(html,
    'content="বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।"',
    'content="' + cfg.description + '"', 'social description');
  html = replaceExact(html, 'content="' + SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg"', 'content="' + cfg.image + '"', 'og:image');
  html = replaceExact(html, '"url": "' + SITE + '/"', '"url": "' + cfg.url + '"', 'structured-data url');
  html = replaceExact(html, '"image": "' + SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg"', '"image": "' + cfg.image + '"', 'structured-data image');
  html = replaceExact(html,
    '"description": "বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।"',
    '"description": "' + cfg.description + '"', 'structured-data description');
  html = replaceExact(html,
    'content="Agri Wisdom কৃষি গেম হাব — রোগ নির্ণয়, পোকা শনাক্তকরণ, আইপিএম সিদ্ধান্ত, খামার ব্যবস্থাপনা ও ৩ডি কৃষি খেলা।"',
    'content="' + HUB.alt + '"', 'og:image:alt and twitter:image:alt');
  html = replaceExact(html,
    'href="' + SITE + '/"', 'href="' + cfg.url + '"', 'canonical');
  html = replaceExact(html,
    'property="og:url" content="' + SITE + '/"', 'property="og:url" content="' + cfg.url + '"', 'og:url');
  html = replaceExact(html,
    'name="twitter:url" content="' + SITE + '/"', 'name="twitter:url" content="' + cfg.url + '"', 'twitter:url');

  const outDir = path.join(dist, cfg.dir);
  fs.mkdirSync(outDir, { recursive: true });
  // Social crawlers read the server-rendered HTML, not the hydrated React app.
  // Guard the exact Bangla image on both Open Graph and Twitter card metadata.
  const expectedImage = 'content="' + HUB.image + '"';
  for (const marker of [
    '<meta property="og:image" ' + expectedImage,
    '<meta name="twitter:image" ' + expectedImage,
    '<meta property="og:image:alt" content="' + HUB.alt + '" />',
    '<meta name="twitter:image:alt" content="' + HUB.alt + '" />',
    '<meta name="twitter:url" content="' + cfg.url + '" />',
    '<meta property="og:locale" content="bn_BD" />',
  ]) {
    if (!html.includes(marker)) {
      throw new Error('build-route-meta: Bangla social metadata validation failed for ' + cfg.dir + ': ' + marker);
    }
  }
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  console.log('build-route-meta: wrote ' + path.relative(process.cwd(), path.join(outDir, 'index.html')) + ' with Bangla OG image.');
}

for (const cfg of [HUB, ...ROUTES]) buildRoute(cfg);
console.log('build-route-meta: generated hub and dedicated game route metadata.');
