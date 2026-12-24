#!/usr/bin/env node
/**
 * Generate route-specific social metadata for the hub and game deep links.
 * The hub remains open-ended; only routes with dedicated artwork are listed.
 */
import fs from 'node:fs';
import path from 'node:path';

const SITE = process.env.OG_SITE_URL || 'https://diagnosis-game.vercel.app';
const HUB_OG_VERSION = 'v8';
const HUB_OG_VERSION = 'v9';
const ROUTE_OG_VERSION = 'v7';
const dist = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(dist, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('build-route-meta: dist/index.html not found — run vite build first.');
  process.exit(1);
}
const base = fs.readFileSync(indexHtmlPath, 'utf8');

const HUB = {
  dir: 'games',
  title: 'Can You Read the Field? | Agri Wisdom Game Hub',
  description: 'Play free interactive agriculture games. Spot crop symptoms, identify pests and diseases, practise IPM and sharpen field decisions. Bangla and English learning, mobile friendly, with new challenges added over time.',
  image: SITE + '/og/og-hub-' + HUB_OG_VERSION + '.jpg',
  alt: 'Agri Wisdom game hub: crop diagnosis, pest and disease identification, IPM decisions, farm simulations and 3D field activities.',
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
    image: SITE + '/og/og-dhaner-daktar-' + ROUTE_OG_VERSION + '.jpg',
    alt: 'ধানের ডাক্তার সিমুলেশন — পর্যবেক্ষণ, নির্ণয়, পরিমাপ, বিশ্লেষণ ও সিদ্ধান্তের অনুশীলন।',
    url: SITE + '/games/dhaner-daktar',
  },
  {
    dir: 'games/smart-farmer',
    title: 'স্মার্ট কৃষক ৩.০ | Agri Wisdom গেম হাব',
    description: 'ফসল, বালাই ও ঝুঁকি ব্যবস্থাপনার বাস্তব দৃশ্যকল্পে সিদ্ধান্ত নিন এবং তার ফলাফল অনুশীলন করুন।',
    image: SITE + '/og/og-smart-farmer-' + ROUTE_OG_VERSION + '.jpg',
    alt: 'স্মার্ট কৃষক ৩.০ — ফসল ও খামার ব্যবস্থাপনার সিদ্ধান্তভিত্তিক সিমুলেশন।',
    url: SITE + '/games/smart-farmer',
  },
  {
    dir: 'games/rice-diagnosis',
    title: 'ধানের মাঠ গোয়েন্দা | Agri Wisdom গেম হাব',
    description: 'ধানের রোগ ও পোকার দৃশ্যমান আলামত দেখুন, পড়ুন ও শুনুন — পর্যবেক্ষণভিত্তিক সিদ্ধান্ত নেওয়ার অনুশীলন।',
    image: SITE + '/og/og-rice-scout-' + ROUTE_OG_VERSION + '.jpg',
    alt: 'ধানের মাঠ গোয়েন্দা — আলামত দেখে রোগ ও পোকা শনাক্তকরণ।',
    url: SITE + '/games/rice-diagnosis',
  },
  {
    dir: 'games/field-snake-3d',
    title: 'ফিল্ড স্নেক ৩ডি | Agri Wisdom গেম হাব',
    description: 'ধানক্ষেতের ৩ডি গ্রিডে স্বাস্থ্যকর উপাদান ও সেচ সংগ্রহ করুন, রোগের উৎস এড়িয়ে চলুন।',
    image: SITE + '/og/og-field-snake-3d-' + ROUTE_OG_VERSION + '.jpg',
    alt: 'ফিল্ড স্নেক ৩ডি — স্বাস্থ্যকর উপাদান সংগ্রহ ও রোগের উৎস এড়ানোর অনুশীলন।',
    url: SITE + '/games/field-snake-3d',
  },
  {
    dir: 'games/disease-triangle',
    title: 'রোগের ত্রিভুজ ৩ডি | Agri Wisdom গেম হাব',
    description: 'হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক বুঝুন — কোন দিক ভাঙলে রোগ প্রতিরোধ করা যায় তা অনুশীলন করুন।',
    image: SITE + '/og/og-disease-triangle-' + ROUTE_OG_VERSION + '.jpg',
    alt: 'রোগের ত্রিভুজ ৩ডি — হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক।',
    url: SITE + '/games/disease-triangle',
  },
  {
    dir: 'games/broken-parts-3d',
    title: 'ভাঙা অংশ মেলান ৩ডি | Agri Wisdom গেম হাব',
    description: 'ভাসমান যন্ত্রাংশকে সঠিক আকৃতির সঙ্গে মিলিয়ে কৃষি যন্ত্রপাতি চেনার ৩ডি অনুশীলন।',
    image: SITE + '/og/og-broken-parts-3d-' + ROUTE_OG_VERSION + '.jpg',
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
  html = replaceExact(html, '<title>Can You Read the Field? | Agri Wisdom Game Hub</title>', '<title>' + cfg.title + '</title>', 'title');
  html = replaceExact(html,
    'name="description" content="Play free interactive agriculture games. Spot crop symptoms, identify pests and diseases, practise IPM and sharpen field decisions. Bangla and English learning, mobile friendly, with new challenges added over time."',
    'name="description" content="' + cfg.description + '"', 'meta description');
  html = replaceExact(html, 'content="Can You Read the Field? | Agri Wisdom Game Hub"', 'content="' + cfg.title + '"', 'social title');
  html = replaceExact(html,
    'content="Play free interactive agriculture games. Spot crop symptoms, identify pests and diseases, practise IPM and sharpen field decisions. Bangla and English learning, mobile friendly, with new challenges added over time."',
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
    '"description": "Free interactive agriculture games for crop diagnosis, pest and disease identification, integrated pest management, farm decision-making and 3D field simulations. New challenges are added over time."',
    '"description": "' + cfg.description + '"', 'structured-data description');
  html = replaceExact(html,
    'content="Agri Wisdom game hub: crop diagnosis, pest and disease identification, IPM decisions, farm simulations and 3D field activities."',
    '"description": "বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।"',
    '"description": "' + cfg.description + '"', 'structured-data description');
  html = replaceExact(html,
    'content="Agri Wisdom কৃষি গেম হাব — রোগ নির্ণয়, পোকা শনাক্তকরণ, আইপিএম সিদ্ধান্ত, খামার ব্যবস্থাপনা ও ৩ডি কৃষি খেলা।"',
    'content="' + cfg.alt + '"', 'og:image:alt');
  html = replaceExact(html,
    'href="' + SITE + '/"', 'href="' + cfg.url + '"', 'canonical');
  html = replaceExact(html,
    'property="og:url" content="' + SITE + '/"', 'property="og:url" content="' + cfg.url + '"', 'og:url');

  const outDir = path.join(dist, cfg.dir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  console.log('build-route-meta: wrote ' + path.relative(process.cwd(), path.join(outDir, 'index.html')));
}

for (const cfg of [HUB, ...ROUTES]) buildRoute(cfg);
console.log('build-route-meta: generated hub and dedicated game route metadata.');
