#!/usr/bin/env node
/**
 * Generate crawler-readable, route-specific social metadata for the hub and
 * every game deep link. GitHub Pages uses its repository subpath; Vercel uses
 * the project root. Each game gets its own dedicated image and canonical URL.
 */
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_SITE = 'https://diagnosis-game.vercel.app';
const IS_GITHUB_PAGES = process.env.GITHUB_PAGES === 'true';
const SITE = process.env.OG_SITE_URL || (IS_GITHUB_PAGES
  ? 'https://moniruzjaman.github.io/diagnosis_game'
  : SOURCE_SITE);
const HUB_IMAGE = SITE + '/og/og-hub-v9.jpg';
const HUB_ALT = 'Agri Wisdom কৃষি গেম হাব — রোগ নির্ণয়, পোকা শনাক্তকরণ, আইপিএম সিদ্ধান্ত, খামার ব্যবস্থাপনা ও ৩ডি কৃষি খেলা।';
const HUB_DESCRIPTION = 'বিনামূল্যে কৃষি বিষয়ক গেম খেলুন। ফসলের রোগ ও পোকা চিনুন, মাঠ পর্যবেক্ষণ করুন এবং সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত অনুশীলন করুন। মোবাইল ও কম্পিউটারে বাংলা-ইংরেজি শেখার অভিজ্ঞতা।';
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
  description: HUB_DESCRIPTION,
  image: HUB_IMAGE,
  alt: HUB_ALT,
  url: SITE + '/games',
};

const ROUTES = [
  {
    dir: 'games/rice-diagnosis', asset: 'rice-scout',
    title: 'ধানের মাঠ গোয়েন্দা | Agri Wisdom',
    description: 'ধানক্ষেতে দৃশ্যমান আলামত দেখে রোগ ও পোকা শনাক্তের অনুশীলন।',
    alt: 'ধানের মাঠ গোয়েন্দা — ধানক্ষেতে রোগ ও পোকার আলামত পর্যবেক্ষণ।',
  },
  {
    dir: 'games/dhaner-daktar', asset: 'rice-doctor',
    title: 'ধানের ডাক্তার সিমুলেশন | Agri Wisdom',
    description: 'CABI ৫-ধাপ প্রোটোকলে ধানের রোগ নির্ণয় — মাঠ পর্যবেক্ষণ থেকে IPM সিদ্ধান্ত পর্যন্ত।',
    alt: 'ধানের ডাক্তার — ধানের রোগ নির্ণয়ের গেম কভার।',
  },
  {
    dir: 'games/crop-doctor-wizard', asset: 'crop-doctor-wizard',
    title: 'ফসল ডাক্তার উইজার্ড | Agri Wisdom',
    description: '১২ ফসলের মাঠ-নোট থেকে লক্ষণ, আক্রান্ত অংশ, বিস্তার ও সম্ভাব্য কারণ নির্ণয়ের অনুশীলন।',
    alt: 'ফসল ডাক্তার উইজার্ড — ফসলের পাতার লক্ষণভিত্তিক রোগ নির্ণয়ের অনুশীলন।',
  },
  {
    dir: 'games/smart-farmer', asset: 'smart-farmer',
    title: 'স্মার্ট কৃষক ৩.০ | Agri Wisdom',
    description: 'ফসল, বালাই, খরচ ও ঝুঁকি ব্যবস্থাপনার বাস্তব দৃশ্যকল্পে কৃষি সিদ্ধান্ত নিন।',
    alt: 'স্মার্ট কৃষক ৩.০ — খামার ব্যবস্থাপনা ও কৃষি সিদ্ধান্তের গেম।',
  },
  {
    dir: 'games/field-snake-3d', asset: 'field-snake-3d',
    title: 'ফিল্ড স্নেক ৩ডি | Agri Wisdom',
    description: 'ধানক্ষেতের ৩ডি গ্রিডে স্বাস্থ্যকর উপাদান সংগ্রহ করুন এবং রোগের উৎস এড়িয়ে চলুন।',
    alt: 'ফিল্ড স্নেক ৩ডি — ধানক্ষেতভিত্তিক ৩ডি গেম।',
  },
  {
    dir: 'games/disease-triangle', asset: 'disease-triangle-3d',
    title: 'রোগের ত্রিভুজ ৩ডি | Agri Wisdom',
    description: 'হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক বুঝে রোগ প্রতিরোধের কৌশল অনুশীলন করুন।',
    alt: 'রোগের ত্রিভুজ ৩ডি — হোস্ট, প্যাথোজেন ও পরিবেশের সম্পর্ক।',
  },
  {
    dir: 'games/broken-parts-3d', asset: 'broken-parts-3d',
    title: 'ভাঙা অংশ মেলান ৩ডি | Agri Wisdom',
    description: 'কৃষি যন্ত্রের ভাঙা অংশ মিলিয়ে যন্ত্রপাতি শনাক্ত করুন।',
    alt: 'ভাঙা অংশ মেলান ৩ডি — কৃষি যন্ত্রপাতির অংশ শনাক্তের খেলা।',
  },
  {
    dir: 'games/field-hunt', asset: 'field-hunt',
    title: 'মাঠ অনুসন্ধান | Agri Wisdom',
    description: 'মাঠের সূত্র, কৃষি শব্দ ও পোকার আলামত খুঁজে পর্যবেক্ষণ দক্ষতা বাড়ান।',
    alt: 'মাঠ অনুসন্ধান — পাতায় পোকার খাওয়ার ক্ষত দেখে মাঠ পর্যবেক্ষণ।',
  },
  {
    dir: 'games/symptom-match', asset: 'symptom-match',
    title: 'লক্ষণ-কারণ মিলান | Agri Wisdom',
    description: 'বাস্তব লক্ষণ দেখে সম্ভাব্য রোগ, পোকা বা কারণের সঙ্গে মিল খুঁজুন।',
    alt: 'লক্ষণ-কারণ মিলান — পাতার দাগের বাস্তব লক্ষণভিত্তিক অনুশীলন।',
  },
  {
    dir: 'games/crop-quickfire', asset: 'crop-quickfire',
    title: 'ক্রপ কুইকফায়ার | Agri Wisdom',
    description: 'দ্রুত প্রশ্নে ফসল, রোগ ও বালাই ব্যবস্থাপনা বিষয়ে জ্ঞান যাচাই করুন।',
    alt: 'ক্রপ কুইকফায়ার — ফসলের খর্বাকৃতির লক্ষণভিত্তিক দ্রুত অনুশীলন।',
  },
  {
    dir: 'games/ipm-sorter', asset: 'ipm-sorter',
    title: 'আইপিএম সর্টার | Agri Wisdom',
    description: 'সাংস্কৃতিক, যান্ত্রিক, জৈবিক ও রাসায়নিক ব্যবস্থাপনার সঠিক ক্রম সাজান।',
    alt: 'আইপিএম সর্টার — ফসলের রোগ ব্যবস্থাপনা ও IPM সিদ্ধান্তের অনুশীলন।',
  },
];

function replaceExact(html, find, replacement, label) {
  if (!html.includes(find)) {
    throw new Error('build-route-meta: expected marker not found (' + label + ').');
  }
  return html.split(find).join(replacement);
}

function buildRoute(cfg) {
  const url = SITE + '/' + cfg.dir;
  const image = SITE + '/og/og-' + cfg.asset + '-v1.jpg';
  let html = base;
  html = replaceExact(html,
    '<title>কৃষি জ্ঞান, এবার খেলতে খেলতে! | Agri Wisdom গেম হাব</title>',
    '<title>' + cfg.title + '</title>', 'title');
  html = replaceExact(html,
    'name="description" content="' + HUB_DESCRIPTION + '"',
    'name="description" content="' + cfg.description + '"', 'description');
  html = replaceExact(html,
    'content="কৃষি জ্ঞান, এবার খেলতে খেলতে! | Agri Wisdom গেম হাব"',
    'content="' + cfg.title + '"', 'social title');
  html = replaceExact(html,
    'content="' + HUB_DESCRIPTION + '"',
    'content="' + cfg.description + '"', 'social description');
  html = replaceExact(html,
    'content="' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    'content="' + image + '"', 'og and twitter images');
  html = replaceExact(html,
    '"image": "' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    '"image": "' + image + '"', 'structured-data image');
  html = replaceExact(html,
    'content="' + HUB_ALT + '"',
    'content="' + cfg.alt + '"', 'image alt');
  html = replaceExact(html,
    'href="' + SOURCE_SITE + '/"',
    'href="' + url + '"', 'canonical');
  html = replaceExact(html,
    'property="og:url" content="' + SOURCE_SITE + '/"',
    'property="og:url" content="' + url + '"', 'og url');
  html = replaceExact(html,
    'name="twitter:url" content="' + SOURCE_SITE + '/"',
    'name="twitter:url" content="' + url + '"', 'twitter url');
  html = replaceExact(html,
    '"url": "' + SOURCE_SITE + '/"',
    '"url": "' + url + '"', 'structured-data url');
  html = replaceExact(html,
    '"description": "' + HUB_DESCRIPTION + '"',
    '"description": "' + cfg.description + '"', 'structured-data description');

  const expected = [
    '<meta property="og:image" content="' + image + '" />',
    '<meta name="twitter:image" content="' + image + '" />',
    '<meta property="og:image:alt" content="' + cfg.alt + '" />',
    '<meta name="twitter:image:alt" content="' + cfg.alt + '" />',
    '<meta property="og:url" content="' + url + '" />',
    '<meta name="twitter:url" content="' + url + '" />',
    '<link rel="canonical" href="' + url + '" />',
  ];
  for (const marker of expected) {
    if (!html.includes(marker)) {
      throw new Error('build-route-meta: social metadata validation failed for ' + cfg.dir + ': ' + marker);
    }
  }
  const imagePath = path.join(dist, 'og', 'og-' + cfg.asset + '-v1.jpg');
  if (!fs.existsSync(imagePath)) throw new Error('build-route-meta: missing game OG image ' + imagePath);

  const outDir = path.join(dist, cfg.dir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  console.log('build-route-meta: wrote ' + path.relative(process.cwd(), path.join(outDir, 'index.html')) + ' with ' + cfg.asset + ' OG image.');
}

function buildRoot() {
  let html = base;
  const url = SITE + '/';
  html = replaceExact(html,
    'href="' + SOURCE_SITE + '/"',
    'href="' + url + '"', 'root canonical');
  html = replaceExact(html,
    'property="og:url" content="' + SOURCE_SITE + '/"',
    'property="og:url" content="' + url + '"', 'root og url');
  html = replaceExact(html,
    'name="twitter:url" content="' + SOURCE_SITE + '/"',
    'name="twitter:url" content="' + url + '"', 'root twitter url');
  html = replaceExact(html,
    '"url": "' + SOURCE_SITE + '/"',
    '"url": "' + url + '"', 'root structured-data url');
  html = replaceExact(html,
    'content="' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    'content="' + HUB_IMAGE + '"', 'root social image');
  html = replaceExact(html,
    '"image": "' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    '"image": "' + HUB_IMAGE + '"', 'root structured-data image');
  fs.writeFileSync(indexHtmlPath, html);
  console.log('build-route-meta: updated root index metadata for ' + url);
}

function buildHub() {
  let html = base;
  const url = HUB.url;
  html = replaceExact(html,
    'href="' + SOURCE_SITE + '/"',
    'href="' + url + '"', 'hub canonical');
  html = replaceExact(html,
    'property="og:url" content="' + SOURCE_SITE + '/"',
    'property="og:url" content="' + url + '"', 'hub og url');
  html = replaceExact(html,
    'name="twitter:url" content="' + SOURCE_SITE + '/"',
    'name="twitter:url" content="' + url + '"', 'hub twitter url');
  html = replaceExact(html,
    'content="' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    'content="' + HUB_IMAGE + '"', 'hub social image');
  html = replaceExact(html,
    '"image": "' + SOURCE_SITE + '/og/og-hub-v9.jpg"',
    '"image": "' + HUB_IMAGE + '"', 'hub structured-data image');
  html = replaceExact(html,
    '"url": "' + SOURCE_SITE + '/"',
    '"url": "' + url + '"', 'hub structured-data url');
  // Keep the hub's image/title/description as authored in index.html.
  const outDir = path.join(dist, HUB.dir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  console.log('build-route-meta: wrote ' + path.relative(process.cwd(), path.join(outDir, 'index.html')) + ' with hub OG image.');
}

buildRoot();
buildHub();
for (const cfg of ROUTES) buildRoute(cfg);
console.log('build-route-meta: generated hub and ' + ROUTES.length + ' game route metadata pages for ' + SITE + '.');
