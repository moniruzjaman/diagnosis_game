#!/usr/bin/env node
/**
 * build-route-meta.mjs
 * Generates per-route HTML entries so every game deep link serves its own
 * Open Graph / Twitter card meta. Runs after `vite build`:
 *   dist/index.html stays the hub; route copies get tailored head tags.
 * Vercel serves static files before rewrites, so crawlers hitting
 * /games/<slug> receive the per-game OG tags while users get the same SPA.
 */
import fs from 'node:fs';
import path from 'node:path';

// The production site is served from Vercel. Social crawlers need absolute image
// and canonical URLs, so default to the stable project alias. OG_SITE_URL can
// override this when deploying to another public origin.
const SITE = process.env.OG_SITE_URL || 'https://diagnosis-game-krishi-ai-team.vercel.app';
// Bump when the OG artwork changes so WhatsApp/Facebook/Telegram re-fetch
// the image instead of serving their cached copy of a previously broken one.
// The version lives IN THE FILENAME (not a ?query) because some social
// crawlers — notably WhatsApp — refuse og:image URLs with query strings.
const OG_VERSION = 'v7';
const dist = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(dist, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('build-route-meta: dist/index.html not found — run `vite build` first.');
  process.exit(1);
}

const base = fs.readFileSync(indexHtmlPath, 'utf8');

const HUB = {
  dir: 'games',
  title: 'আপনি কি ধানের মাঠ পড়তে পারেন? | Agri Wisdom',
  description: 'ধানক্ষেতে আলামত খুঁজুন, রোগ-পোকা চিনুন ও সঠিক কৃষি সিদ্ধান্ত নিন—চারটি দ্রুত অনুশীলন মিনি-গেমসহ মোট ১০টি ফ্রি বাংলা কৃষি গেমে খেলতে খেলতে শিখুন।',
  image: `${SITE}/og/og-hub-${OG_VERSION}.jpg`,
  alt: 'ধানক্ষেতে কৃষি শেখার ১০টি গেম: ছয়টি প্রধান অভিজ্ঞতা এবং চারটি দ্রুত অনুশীলন মিনি-গেম।',
  url: `${SITE}/games`,
};

const ROUTES = [
  {
    dir: 'games/dhaner-daktar',
    title: 'ধানের ডাক্তার সিমুলেশন | Agri Wisdom গেম হাব',
    description: 'ধানের রোগ নির্ণয়ের সম্পূর্ণ যাত্রা — মাঠ পর্যবেক্ষণ থেকে IPM সিদ্ধান্ত পর্যন্ত। পয়েন্ট, হিন্ট ও অ্যাচিভমেন্টসহ CABI ৫-ধাপ প্রোটোকলের অনুশীলন।',
    image: `${SITE}/og/og-dhaner-daktar-${OG_VERSION}.jpg`,
    alt: 'ধানের ডাক্তার সিমুলেশন — CABI ৫-ধাপ প্রোটোকলের অনুশীলন (দেখুন, নির্ণয়, পরিমাপ, বিশ্লেষণ, সিদ্ধান্ত)',
    url: `${SITE}/games/dhaner-daktar`,
  },
  {
    dir: 'games/smart-farmer',
    title: 'স্মার্ট কৃষক ৩.০ | Agri Wisdom গেম হাব',
    description: 'কৃষি ব্যবস্থাপনার বিভিন্ন পরিস্থিতিতে সিদ্ধান্ত নিন এবং তার ফলাফল অনুশীলন করুন — ফসল, বালাই ও ঝুঁকি ব্যবস্থাপনার বাস্তব দৃশ্যকল্প।',
    image: `${SITE}/og/og-smart-farmer-${OG_VERSION}.jpg`,
    alt: 'স্মার্ট কৃষক ৩.০ — বাস্তব কৃষি ব্যবস্থাপনা সিমুলেশন',
    url: `${SITE}/games/smart-farmer`,
  },
  {
    dir: 'games/rice-diagnosis',
    title: 'ধানের মাঠ গোয়েন্দা | Agri Wisdom গেম হাব',
    description: 'ধানের রোগ ও পোকার দৃশ্যমান আলামত দেখুন, পড়ুন ও শুনুন — পর্যবেক্ষণভিত্তিক সিদ্ধান্ত নেওয়ার অনুশীলন।',
    image: `${SITE}/og/og-rice-scout-${OG_VERSION}.jpg`,
    alt: 'ধানের মাঠ গোয়েন্দা — আলামত দেখে রোগ শনাক্তকরণ',
    url: `${SITE}/games/rice-diagnosis`,
  },
  {
    dir: 'games/field-snake-3d',
    title: 'ফিল্ড স্নেক ৩ডি | Agri Wisdom গেম হাব',
    description: 'ধানক্ষেতের গ্রিডে ৩ডি সাপ চালিয়ে সুষম দানা ও সেচ সংগ্রহ করুন, রোগাক্ত পাতা এড়িয়ে চলুন — খেলার সময় উপর-নিচের বার নিজে থেকেই লুকিয়ে যায়।',
    image: `${SITE}/og/og-field-snake-3d-${OG_VERSION}.jpg`,
    alt: 'ফিল্ড স্নেক ৩ডি — ধানক্ষেতের গ্রিডে সুষম দানা (+১০) ও সেচের ফোঁটা (+৫) সংগ্রহ, রোগাক্ত পাতা এড়ানো; স্বাস্থ্যকর উপাদান বনাম রোগের উৎস চেনার অনুশীলন।',
    url: `${SITE}/games/field-snake-3d`,
  },
  {
    dir: 'games/disease-triangle',
    title: 'রোগের ত্রিভুজ ৩ডি | Agri Wisdom গেম হাব',
    description: 'হোস্ট, প্যাথোজেন ও পরিবেশের ৩ডি ত্রিভুজ ঘুরিয়ে দেখুন — কোন দিক ভাঙলে রোগ থামে তা দৃশ্যকল্পভিত্তিক অনুশীলনে শিখুন।',
    image: `${SITE}/og/og-disease-triangle-${OG_VERSION}.jpg`,
    alt: 'রোগের ত্রিভুজ ৩ডি — হোস্ট, প্যাথোজেন ও পরিবেশের ত্রিভুজ; এক দিক ভাঙলেই রোগ থামে, ৮টি বাস্তব দৃশ্যকল্পে IPM সিদ্ধান্তের অনুশীলন।',
    url: `${SITE}/games/disease-triangle`,
  },
  {
    dir: 'games/broken-parts-3d',
    title: 'ভাঙা অংশ মেলান ৩ডি | Agri Wisdom গেম হাব',
    description: 'ভাসমান ভাঙা যন্ত্রাংশ মিলিয়ে ছায়া যন্ত্রে জোড়া লাগান — কৃষি যন্ত্রপাতি চেনার ৩ডি অনুশীলন।',
    image: `${SITE}/og/og-broken-parts-3d-${OG_VERSION}.jpg`,
    alt: 'ভাঙা অংশ মেলান ৩ডি — নজল, চাকা, কাস্তে ও হাতলের মতো যন্ত্রাংশ ছায়ার আকৃতির সঙ্গে মিলিয়ে ৬টি সাধারণ কৃষি যন্ত্র চেনার অনুশীলন।',
    url: `${SITE}/games/broken-parts-3d`,
  },
];

function replaceExact(html, find, repl, label) {
  if (!html.includes(find)) {
    console.error(`build-route-meta: expected marker not found (${label}). Aborting to avoid stale tags.`);
    process.exit(1);
  }
  return html.split(find).join(repl);
}

function buildRoute(cfg) {
  let html = base;
  html = replaceExact(html, '<title>আপনি কি ধানের মাঠ পড়তে পারেন? | Agri Wisdom</title>', `<title>${cfg.title}</title>`, 'title');
  html = replaceExact(html, 'name="description" content="ধানক্ষেতে আলামত খুঁজুন, রোগ-পোকা চিনুন ও সঠিক কৃষি সিদ্ধান্ত নিন—চারটি দ্রুত অনুশীলন মিনি-গেমসহ মোট ১০টি ফ্রি বাংলা কৃষি গেমে খেলতে খেলতে শিখুন।"', `name="description" content="${cfg.description}"`, 'meta description');
  html = replaceExact(html, 'content="আপনি কি ধানের মাঠ পড়তে পারেন? | Agri Wisdom"', `content="${cfg.title}"`, 'og:title');
  html = replaceExact(html, 'content="ধানক্ষেতে আলামত খুঁজুন, রোগ-পোকা চিনুন ও সঠিক কৃষি সিদ্ধান্ত নিন—চারটি দ্রুত অনুশীলন মিনি-গেমসহ মোট ১০টি ফ্রি বাংলা কৃষি গেমে খেলতে খেলতে শিখুন।"', `content="${cfg.description}"`, 'og:description');
  html = replaceExact(html, `content="${SITE}/og/og-hub-${OG_VERSION}.jpg"`, `content="${cfg.image}"`, 'og:image');
  html = replaceExact(html, `"url": "${SITE}/"`, `"url": "${cfg.url}"`, 'structured-data url');
  html = replaceExact(html, `"image": "${SITE}/og/og-hub-${OG_VERSION}.jpg"`, `"image": "${cfg.image}"`, 'structured-data image');
  html = replaceExact(html, '"description": "মোট ১০টি ফ্রি বাংলা কৃষি গেমে আলামত শনাক্ত, সঠিক সিদ্ধান্ত ও মাঠ পর্যবেক্ষণ অনুশীলন করুন।"', `"description": "${cfg.description}"`, 'structured-data description');
  html = replaceExact(
    html,
    'content="Agri Wisdom: 10 free agricultural learning games. Play and Learn crop diagnosis, pest identification and field decisions."',
    `content="${cfg.alt}"`,
    'og:image:alt'
  );
  html = replaceExact(
    html,
    'content="Open the Agri Wisdom Vercel Game Hub to play all 10 free agricultural learning games."',
    `content="${cfg.alt}"`,
    'twitter:image:alt'
  );
  html = replaceExact(html, `href="${SITE}/"`, `href="${cfg.url}"`, 'canonical');
  html = replaceExact(html, `property="og:url" content="${SITE}/"`, `property="og:url" content="${cfg.url}"`, 'og:url');

  const outDir = path.join(dist, cfg.dir);
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'index.html');
  fs.writeFileSync(outPath, html);
  console.log(`build-route-meta: wrote ${path.relative(process.cwd(), outPath)} (${cfg.title})`);
}

const ROUTE_COUNT = [HUB, ...ROUTES].length;
for (const cfg of [HUB, ...ROUTES]) buildRoute(cfg);
console.log(`build-route-meta: done — ${ROUTE_COUNT} route entries generated.`);
