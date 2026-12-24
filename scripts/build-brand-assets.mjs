#!/usr/bin/env node
/**
 * Build app icons and platform-ready Agri Wisdom social artwork.
 * Uses only the repository's existing local canvas dependency and the
 * per-game JPEG artwork decoded by decode-og-assets.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage, registerFont } from 'canvas';

const root = process.cwd();
const dist = path.join(root, 'dist');
const iconSource = path.join(root, 'public', 'icons', 'app-icon.svg');
const ogDir = path.join(dist, 'og');
const socialDir = path.join(dist, 'social');
const W = 1200;
const H = 630;
const fontAssetsDir = path.join(root, 'og-assets', 'fonts');
const fontOutputDir = path.join(root, 'node_modules', '.cache', 'og-fonts');

function registerBengaliFont(file, weight) {
  const source = path.join(fontAssetsDir, file + '.b64');
  if (!fs.existsSync(source)) throw new Error('Missing bundled Bengali font: ' + source);
  const fontBuffer = Buffer.from(fs.readFileSync(source, 'utf8').trim(), 'base64');
  if (fontBuffer.length < 50000 || fontBuffer.subarray(0, 4).toString('hex') !== '00010000') {
    throw new Error('Invalid Bengali TTF font payload: ' + file);
  }
  fs.mkdirSync(fontOutputDir, { recursive: true });
  const fontPath = path.join(fontOutputDir, file);
  fs.writeFileSync(fontPath, fontBuffer);
  registerFont(fontPath, { family: 'Noto Sans Bengali', weight });
  console.log('social-assets: registered Noto Sans Bengali ' + weight + ' (' + fontBuffer.length + ' bytes)');
}

registerBengaliFont('NotoSansBengali-Regular.ttf', 'normal');
registerBengaliFont('NotoSansBengali-Bold.ttf', 'bold');

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fillRound(ctx, x, y, w, h, r, fill, stroke) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function coverImage(ctx, image, x, y, w, h, radius = 12) {
  if (!image) {
    fillRound(ctx, x, y, w, h, radius, '#1c6346');
    return;
  }
  ctx.save();
  roundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const scale = Math.max(w / image.width, h / image.height);
  const dw = image.width * scale;
  const dh = image.height * scale;
  ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function text(ctx, value, x, y, size, color = '#ffffff', weight = 700, maxWidth) {
  ctx.font = weight + ' ' + size + 'px Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  if (maxWidth) {
    let v = value;
    while (ctx.measureText(v).width > maxWidth && v.length > 4) v = v.slice(0, -2);
    if (v !== value) v += '…';
    ctx.fillText(v, x, y);
  } else {
    ctx.fillText(value, x, y);
  }
  const hasBengali = /[\\u0980-\\u09FF]/.test(value);
  const family = hasBengali ? '"Noto Sans Bengali", sans-serif' : 'Arial, sans-serif';
  const faceWeight = weight >= 600 ? 700 : 400;
  let fittedSize = size;
  ctx.font = faceWeight + ' ' + fittedSize + 'px ' + family;
  // Never truncate Bangla by slicing code units: that can split a grapheme or
  // conjunct. Reduce the font size instead, preserving the complete wording.
  if (maxWidth) {
    while (ctx.measureText(value).width > maxWidth && fittedSize > 10) {
      fittedSize -= 1;
      ctx.font = faceWeight + ' ' + fittedSize + 'px ' + family;
    }
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function background(ctx, width, height) {
  const g = ctx.createLinearGradient(0, 0, width, height);
  g.addColorStop(0, '#041f1b');
  g.addColorStop(0.55, '#07583e');
  g.addColorStop(1, '#092b22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = '#a6d96a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(width * (0.58 + i * 0.055), height);
    ctx.lineTo(width * (0.50 + i * 0.018), height * 0.42);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(width * 0.82, height * 0.18, 5, width * 0.82, height * 0.18, width * 0.55);
  glow.addColorStop(0, 'rgba(245,205,95,0.22)');
  glow.addColorStop(1, 'rgba(245,205,95,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}

function header(ctx, width, y, compact = false) {
  fillRound(ctx, 54, y - 38, compact ? 270 : 310, 48, 22, '#0b704d', '#b8e36c');
  text(ctx, 'AGRI WISDOM  /  GAME HUB', 72, y - 7, compact ? 17 : 19, '#f8e18a', 800);
  text(ctx, 'AGRI WISDOM  •  কৃষি গেম হাব', 72, y - 7, compact ? 17 : 19, '#f8e18a', 800, compact ? 240 : 280);
}

function card(ctx, item, x, y, w, h, mode = 'landscape') {
  fillRound(ctx, x, y, w, h, 18, '#103f31', '#4b9b65');
  if (mode === 'landscape') {
    coverImage(ctx, item.image, x + 8, y + 8, w - 16, Math.round(h * 0.53), 12);
    text(ctx, item.title, x + 16, y + h * 0.53 + 36, 20, '#ffffff', 800, w - 32);
    text(ctx, item.desc, x + 16, y + h * 0.53 + 64, 14, '#d5ead9', 500, w - 32);
  } else if (mode === 'horizontal') {
    coverImage(ctx, item.image, x + 10, y + 10, Math.round(w * 0.38), h - 20, 12);
    const tx = x + w * 0.43;
    text(ctx, item.title, tx, y + h * 0.43, 25, '#ffffff', 800, w * 0.53);
    text(ctx, item.desc, tx, y + h * 0.68, 18, '#d5ead9', 500, w * 0.53);
  } else {
    coverImage(ctx, item.image, x + 10, y + 10, w - 20, Math.round(h * 0.58), 12);
    text(ctx, item.title, x + 18, y + h * 0.58 + 42, 23, '#ffffff', 800, w - 36);
    text(ctx, item.desc, x + 18, y + h * 0.58 + 74, 17, '#d5ead9', 500, w - 36);
    text(ctx, item.label, x + 16, y + h * 0.53 + 24, 12, '#f3d36b', 800, w - 32);
    text(ctx, item.title, x + 16, y + h * 0.53 + 48, 19, '#ffffff', 800, w - 32);
    text(ctx, item.desc, x + 16, y + h * 0.53 + 74, 13, '#d5ead9', 500, w - 32);
  } else if (mode === 'horizontal') {
    coverImage(ctx, item.image, x + 10, y + 10, Math.round(w * 0.38), h - 20, 12);
    const tx = x + w * 0.43;
    text(ctx, item.label, tx, y + h * 0.29, 14, '#f3d36b', 800, w * 0.53);
    text(ctx, item.title, tx, y + h * 0.53, 24, '#ffffff', 800, w * 0.53);
    text(ctx, item.desc, tx, y + h * 0.76, 17, '#d5ead9', 500, w * 0.53);
  } else {
    coverImage(ctx, item.image, x + 10, y + 10, w - 20, Math.round(h * 0.58), 12);
    text(ctx, item.label, x + 18, y + h * 0.58 + 24, 13, '#f3d36b', 800, w - 36);
    text(ctx, item.title, x + 18, y + h * 0.58 + 51, 22, '#ffffff', 800, w - 36);
    text(ctx, item.desc, x + 18, y + h * 0.58 + 82, 16, '#d5ead9', 500, w - 36);
  }
}

function footer(ctx, width, y, size = 19) {
  fillRound(ctx, 54, y - 36, width - 108, 48, 22, '#f1ce58');
  ctx.font = '800 ' + size + 'px Arial, sans-serif';
  ctx.fillStyle = '#123c2a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PLAY FREE  •  BUILD FIELD SKILLS  •  NEW CHALLENGES AHEAD', width / 2, y - 12);
  ctx.font = '700 ' + size + 'px "Noto Sans Bengali", sans-serif';
  ctx.fillStyle = '#123c2a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('বিনামূল্যে খেলুন  •  মাঠের দক্ষতা গড়ুন  •  নতুন চ্যালেঞ্জ', width / 2, y - 12);
}

function landscape(items, width, height) {
  const c = createCanvas(width, height);
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.scale(width / W, height / H);
  background(ctx, W, H);
  header(ctx, W, 78);
  text(ctx, 'CAN YOU READ', 58, 190, 61, '#ffffff', 900);
  text(ctx, 'THE FIELD?', 58, 260, 68, '#f6d66e', 900);
  text(ctx, 'Spot the symptom. Identify the threat.', 62, 315, 22, '#e7f4e9', 600, 440);
  text(ctx, 'Make the right call.', 62, 348, 22, '#e7f4e9', 600);
  text(ctx, 'DIAGNOSE  •  DECIDE  •  EXPLORE  •  SIMULATE', 62, 405, 15, '#b8e36c', 800, 450);
  text(ctx, 'কৃষি শিখুন', 58, 190, 61, '#ffffff', 900, 440);
  text(ctx, 'খেলতে খেলতে!', 58, 260, 68, '#f6d66e', 900, 440);
  text(ctx, 'রোগ চিনুন • পোকা শনাক্ত করুন', 62, 315, 22, '#e7f4e9', 600, 440);
  text(ctx, 'সঠিক সিদ্ধান্ত নিন', 62, 348, 22, '#e7f4e9', 600);
  text(ctx, 'পর্যবেক্ষণ  •  বিশ্লেষণ  •  আইপিএম  •  অনুশীলন', 62, 405, 15, '#b8e36c', 800, 450);
  card(ctx, items[0], 530, 78, 300, 222, 'landscape');
  card(ctx, items[1], 850, 78, 300, 222, 'landscape');
  card(ctx, items[2], 530, 316, 300, 222, 'landscape');
  card(ctx, items[3], 850, 316, 300, 222, 'landscape');
  footer(ctx, W, 600, 17);
  ctx.restore();
  return c;
}

function square(items) {
  const size = 1080;
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  background(ctx, size, size);
  header(ctx, size, 74, true);
  text(ctx, 'CAN YOU READ', 54, 190, 70, '#ffffff', 900);
  text(ctx, 'THE FIELD?', 54, 275, 78, '#f6d66e', 900);
  text(ctx, 'Spot symptoms • Identify threats • Make better decisions', 58, 330, 22, '#e7f4e9', 600, 950);
  text(ctx, 'কৃষি শিখুন', 54, 190, 70, '#ffffff', 900, 950);
  text(ctx, 'খেলতে খেলতে!', 54, 275, 78, '#f6d66e', 900, 950);
  text(ctx, 'রোগ চিনুন • পোকা শনাক্ত করুন • সঠিক সিদ্ধান্ত নিন', 58, 330, 22, '#e7f4e9', 600, 950);
  const cw = 470, ch = 285;
  card(ctx, items[0], 54, 390, cw, ch, 'square');
  card(ctx, items[1], 556, 390, cw, ch, 'square');
  card(ctx, items[2], 54, 690, cw, ch, 'square');
  card(ctx, items[3], 556, 690, cw, ch, 'square');
  footer(ctx, size, 1030, 18);
  return c;
}

function portrait(items, width, height, story = false) {
  const c = createCanvas(width, height);
  const ctx = c.getContext('2d');
  background(ctx, width, height);
  header(ctx, width, 82, true);
  text(ctx, 'CAN YOU READ', 56, 210, 78, '#ffffff', 900);
  text(ctx, 'THE FIELD?', 56, 305, 88, '#f6d66e', 900);
  text(ctx, 'Spot the symptom.', 62, 365, 29, '#e7f4e9', 600);
  text(ctx, 'Identify the threat. Make the right call.', 62, 408, 25, '#e7f4e9', 600, width - 120);
  const list = story ? items.concat(items.slice(4, 6)) : items.slice(0, 4);
  text(ctx, 'কৃষি শিখুন', 56, 210, 78, '#ffffff', 900, width - 112);
  text(ctx, 'খেলতে খেলতে!', 56, 305, 88, '#f6d66e', 900, width - 112);
  text(ctx, 'রোগ চিনুন • পোকা শনাক্ত করুন', 62, 365, 29, '#e7f4e9', 600, width - 124);
  text(ctx, 'মাঠের আলামত বুঝুন, সঠিক সিদ্ধান্ত নিন', 62, 408, 25, '#e7f4e9', 600, width - 120);
  const list = story ? items : items.slice(0, 4);
  const top = story ? 500 : 480;
  const gap = story ? 20 : 24;
  const cardH = story ? 190 : 365;
  if (story) {
    list.forEach((item, i) => card(ctx, item, 54, top + i * (cardH + gap), width - 108, cardH, 'horizontal'));
    footer(ctx, width, height - 48, 21);
  } else {
    const cw = (width - 132) / 2;
    card(ctx, list[0], 54, top, cw, cardH, 'square');
    card(ctx, list[1], 78 + cw, top, cw, cardH, 'square');
    card(ctx, list[2], 54, top + cardH + 26, cw, cardH, 'square');
    card(ctx, list[3], 78 + cw, top + cardH + 26, cw, cardH, 'square');
    footer(ctx, width, height - 48, 19);
  }
  return c;
}

async function save(canvas, file, quality = 0.9) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, canvas.toBuffer('image/jpeg', { quality, progressive: true }));
  console.log('social-assets: ' + path.relative(dist, file) + ' (' + canvas.width + 'x' + canvas.height + ')');
}

if (!fs.existsSync(iconSource)) throw new Error('App icon source is missing.');
const icon = await loadImage(fs.readFileSync(iconSource));
async function saveIcon(file, size) {
  const c = createCanvas(size, size);
  c.getContext('2d').drawImage(icon, 0, 0, size, size);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, c.toBuffer('image/png'));
}
await saveIcon(path.join(dist, 'icons', 'apple-touch-icon.png'), 180);
await saveIcon(path.join(dist, 'icons', 'app-192.png'), 192);
await saveIcon(path.join(dist, 'icons', 'app-512.png'), 512);

const specs = [
  ['og-dhaner-daktar-v7.jpg', 'CROP DIAGNOSIS', 'Diagnose crop symptoms', 'Observe clues and follow a structured diagnosis.'],
  ['og-rice-scout-v7.jpg', 'PEST & DISEASE', 'Identify field threats', 'Recognise visible pest and disease evidence.'],
  ['og-disease-triangle-v7.jpg', 'IPM DECISIONS', 'Practise prevention', 'Explore host, pathogen and environment interactions.'],
  ['og-smart-farmer-v7.jpg', 'FARM SIMULATION', 'Make field decisions', 'Manage crop, pest and seasonal risks.'],
  ['og-field-snake-3d-v7.jpg', '3D FIELD PLAY', 'Explore a 3D paddy', 'Collect healthy inputs and avoid disease sources.'],
  ['og-broken-parts-3d-v7.jpg', 'FARM TOOLS', 'Match machine parts', 'Build machinery recognition and spatial skills.'],
  ['og-dhaner-daktar-v7.jpg', 'রোগ নির্ণয়', 'ধানের ডাক্তার', 'আলামত দেখে কারণ বুঝুন'],
  ['og-rice-scout-v7.jpg', 'রোগ ও পোকা', 'মাঠ গোয়েন্দা', 'ক্ষেতে সমস্যা শনাক্ত করুন'],
  ['og-disease-triangle-v7.jpg', 'আইপিএম সিদ্ধান্ত', 'রোগের ত্রিভুজ', 'প্রতিরোধের সম্পর্ক বুঝুন'],
  ['og-smart-farmer-v7.jpg', 'খামার ব্যবস্থাপনা', 'স্মার্ট কৃষক', 'সঠিক কৃষি সিদ্ধান্ত নিন'],
  ['og-field-snake-3d-v7.jpg', '৩ডি মাঠ খেলা', 'ফিল্ড স্নেক', 'সুস্থ উপাদান সংগ্রহ করুন'],
  ['og-broken-parts-3d-v7.jpg', 'কৃষি যন্ত্রপাতি', 'যন্ত্রাংশ মেলান', 'যন্ত্রের অংশ চিনে নিন'],
];
const items = [];
for (const spec of specs) {
  const file = path.join(ogDir, spec[0]);
  if (!fs.existsSync(file)) throw new Error('Missing game artwork: ' + spec[0]);
  items.push({ image: await loadImage(file), label: spec[1], title: spec[2], desc: spec[3] });
}
await save(landscape(items, 1200, 630), path.join(ogDir, 'og-hub-v8.jpg'), 0.9);
await save(landscape(items, 1200, 630), path.join(ogDir, 'og-hub-v9.jpg'), 0.9);
await save(landscape(items, 1280, 720), path.join(socialDir, 'agri-wisdom-landscape-1280x720.jpg'));
await save(square(items), path.join(socialDir, 'agri-wisdom-square-1080x1080.jpg'));
await save(portrait(items, 1080, 1350, false), path.join(socialDir, 'agri-wisdom-portrait-1080x1350.jpg'));
await save(portrait(items, 1080, 1920, true), path.join(socialDir, 'agri-wisdom-story-1080x1920.jpg'));
