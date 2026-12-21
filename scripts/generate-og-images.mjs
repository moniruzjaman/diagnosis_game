#!/usr/bin/env node
/**
 * generate-og-images.mjs
 * Generates OG images for the diagnosis game using Bangladesh colors.
 * Colors: Bangladesh Green #006A4E, Red #D62618, Gold #F4C600, White #FFFFFF
 */

import { createCanvas, registerFont } from 'canvas';
import fs from 'node:fs';
import path from 'node:path';

const WIDTH = 1200;
const HEIGHT = 630;

const BENGALI_FONT = '/usr/share/fonts/truetype/noto/NotoSansBengali-Regular.ttf';
const BENGALI_FONT_BOLD = '/usr/share/fonts/truetype/noto/NotoSansBengali-SemiBold.ttf';
if (fs.existsSync(BENGALI_FONT)) registerFont(BENGALI_FONT, { family: 'Noto Sans Bengali', weight: '400' });
if (fs.existsSync(BENGALI_FONT_BOLD)) registerFont(BENGALI_FONT_BOLD, { family: 'Noto Sans Bengali', weight: '700' });

// Bangladesh official colors
const COLORS = {
  green: '#006A4E',      // Bangladesh Green
  red: '#D62618',        // Bangladesh Red
  gold: '#F4C600',       // Bangladesh Gold
  white: '#FFFFFF',      // White
  darkGreen: '#004D35',  // Darker green for gradients
  darkRed: '#9B1C14',    // Darker red for gradients
};

// Helper functions
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGradientBackground(ctx) {
  // Main gradient background - Bangladesh flag inspired
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, COLORS.darkGreen);
  gradient.addColorStop(0.5, COLORS.green);
  gradient.addColorStop(1, COLORS.darkGreen);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Add subtle pattern overlay
  ctx.save();
  ctx.globalAlpha = 0.08;
  for (let x = -200; x < WIDTH + 200; x += 40) {
    for (let y = -200; y < HEIGHT + 200; y += 40) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.gold;
      ctx.fill();
    }
  }
  ctx.restore();

  // Top accent bar - Red
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, WIDTH, 8);

  // Bottom accent bar - Gold
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, HEIGHT - 8, WIDTH, 8);

  // Left accent bar - Green
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(0, 0, 8, HEIGHT);

  // Right accent bar - Gold
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(WIDTH - 8, 0, 8, HEIGHT);
}

function drawRicePlant(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Stem
  ctx.strokeStyle = '#2E7D32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -60);
  ctx.stroke();

  // Leaves
  ctx.fillStyle = '#4CAF50';
  for (let i = 0; i < 4; i++) {
    const leafY = -15 - i * 12;
    const leafLen = 25 - i * 3;
    ctx.beginPath();
    ctx.moveTo(0, leafY);
    ctx.quadraticCurveTo(-leafLen, leafY - 8, 0, leafY - 15);
    ctx.quadraticCurveTo(leafLen, leafY - 8, 0, leafY);
    ctx.fill();
  }

  // Panicle (rice head)
  ctx.fillStyle = '#F9A825';
  ctx.beginPath();
  ctx.ellipse(0, -65, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grains
  ctx.fillStyle = '#FFD54F';
  for (let i = 0; i < 8; i++) {
    const gx = Math.sin(i * 12.9898 + x * 0.1 + y * 0.07) * 10;
    const gy = -65 + Math.cos(i * 7.233 + x * 0.03) * 15;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 3, 5, i * 0.37, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawBadge(ctx, x, y, text, bgColor, textColor = COLORS.white) {
  const padding = 16;
  const fontSize = 23;
  ctx.font = `bold ${fontSize}px "Noto Sans Bengali", Arial, sans-serif`;
  const textWidth = ctx.measureText(text).width;
  const w = textWidth + padding * 2;
  const h = fontSize + 16;
  const r = 12;

  drawRoundedRect(ctx, x - w/2, y - h/2, w, h, r);
  ctx.fillStyle = bgColor;
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 4);
}

function generateHubImage() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Marketing-first key art: a recognisable rice landscape, a field-walking
  // farmer, one memorable question, and three clear ways to play.
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#062b25');
  sky.addColorStop(0.42, '#0d684b');
  sky.addColorStop(0.72, '#76a95c');
  sky.addColorStop(1, '#183f2b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Warm late-afternoon light.
  const sun = ctx.createRadialGradient(920, 150, 12, 920, 150, 310);
  sun.addColorStop(0, 'rgba(255,221,132,0.72)');
  sun.addColorStop(0.35, 'rgba(255,205,104,0.20)');
  sun.addColorStop(1, 'rgba(255,205,104,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(570, 0, 630, 470);

  // Distant tree line and village silhouettes.
  ctx.fillStyle = '#174a34';
  ctx.beginPath();
  ctx.moveTo(0, 258);
  for (let x = 0; x <= WIDTH; x += 36) {
    const y = 220 + Math.sin(x * 0.017) * 13 + Math.sin(x * 0.043) * 7;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(WIDTH, 350);
  ctx.lineTo(0, 350);
  ctx.closePath();
  ctx.fill();

  // Layered rice plots, converging toward the horizon for depth.
  const fieldRows = [
    { y: 270, color: '#4b8a43', alpha: 0.95 },
    { y: 330, color: '#34783d', alpha: 0.96 },
    { y: 405, color: '#205d35', alpha: 0.98 },
    { y: 500, color: '#17472d', alpha: 1 },
  ];
  for (const row of fieldRows) {
    ctx.fillStyle = row.color;
    ctx.globalAlpha = row.alpha;
    ctx.beginPath();
    ctx.moveTo(0, row.y);
    ctx.lineTo(WIDTH, row.y - 18);
    ctx.lineTo(WIDTH, row.y + 85);
    ctx.lineTo(0, row.y + 105);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Water channels catch the warm sky and define the rice-field geometry.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x = 660 + i * 70;
    ctx.strokeStyle = i % 2 ? 'rgba(173,218,172,0.34)' : 'rgba(246,213,137,0.42)';
    ctx.lineWidth = 2 + i * 0.45;
    ctx.beginPath();
    ctx.moveTo(590 + (x - 590) * 0.22, 270);
    ctx.lineTo(x, 630);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const y = 345 + i * 42;
    ctx.strokeStyle = 'rgba(201,225,157,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(560, y);
    ctx.lineTo(1200, y - 24);
    ctx.stroke();
  }
  ctx.restore();

  // Rice plants in the foreground: stylised leaves and golden panicles.
  function stalk(x, y, scale, lean, ripe) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#9bc66c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 0.3, -35, lean, -82);
    ctx.stroke();
    for (let j = 0; j < 4; j++) {
      const yy = -18 - j * 15;
      ctx.fillStyle = j % 2 ? '#5d9a48' : '#83b75b';
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.quadraticCurveTo(lean - 34, yy - 24, lean - 8, yy - 5);
      ctx.quadraticCurveTo(lean - 2, yy + 2, 0, yy);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(lean * 0.45, yy - 5);
      ctx.quadraticCurveTo(lean + 32, yy - 28, lean + 18, yy - 1);
      ctx.quadraticCurveTo(lean + 8, yy + 5, lean * 0.45, yy - 5);
      ctx.fill();
    }
    ctx.strokeStyle = ripe ? '#e7c56b' : '#9bc66c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lean, -82);
    ctx.quadraticCurveTo(lean + 22, -94, lean + 26, -116);
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = ripe ? '#f3d27a' : '#b5cf71';
      ctx.beginPath();
      ctx.ellipse(lean + 12 + k * 5, -91 - k * 4, 3.5, 7, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (let i = 0; i < 12; i++) {
    stalk(600 + i * 58, 640, 0.72 + (i % 3) * 0.1, (i % 2 ? 1 : -1) * (12 + i), i % 3 === 0);
  }

  // A field farmer walking between rows (vector artwork, not emoji).
  // Grounded stance, modest stride, gamcha and a traditional sun hat.
  const fx = 965, fy = 500;
  ctx.save();
  ctx.translate(fx, fy);
  // Soft ground shadow.
  ctx.fillStyle = 'rgba(0,20,12,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 58, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Rear leg and sandal.
  ctx.fillStyle = '#27352b';
  ctx.beginPath();
  ctx.moveTo(-13, -74); ctx.lineTo(-1, -74); ctx.lineTo(-8, -18); ctx.lineTo(-28, -8);
  ctx.lineTo(-34, -14); ctx.lineTo(-18, -31); ctx.closePath(); ctx.fill();
  // Front leg in a small walking stride.
  ctx.fillStyle = '#344235';
  ctx.beginPath();
  ctx.moveTo(7, -74); ctx.lineTo(22, -74); ctx.lineTo(30, -22); ctx.lineTo(47, -10);
  ctx.lineTo(43, -3); ctx.lineTo(15, -8); ctx.lineTo(1, -34); ctx.closePath(); ctx.fill();
  // Lungi.
  ctx.fillStyle = '#e8dfc3';
  ctx.beginPath();
  ctx.moveTo(-24, -116); ctx.lineTo(25, -116); ctx.lineTo(22, -70);
  ctx.lineTo(-20, -70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a7958';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-20, -103); ctx.lineTo(21, -103); ctx.stroke();
  // Shirt and torso.
  ctx.fillStyle = '#176b4b';
  drawRoundedRect(ctx, -27, -174, 56, 65, 12);
  ctx.fill();
  // Gamcha across the shoulder.
  ctx.strokeStyle = '#e8e1c9';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-17, -165); ctx.lineTo(18, -118); ctx.stroke();
  ctx.strokeStyle = '#c84b35';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, -157); ctx.lineTo(21, -119); ctx.stroke();
  // Arms: relaxed, low swing rather than raised running arms.
  ctx.strokeStyle = '#bd8658';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -160); ctx.lineTo(-39, -111); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -160); ctx.lineTo(35, -119); ctx.stroke();
  // Neck and face.
  ctx.fillStyle = '#bd8658';
  drawRoundedRect(ctx, -9, -190, 18, 22, 5); ctx.fill();
  ctx.fillStyle = '#c99162';
  ctx.beginPath(); ctx.arc(0, -205, 25, 0, Math.PI * 2); ctx.fill();
  // Hair and moustache.
  ctx.fillStyle = '#1b241c';
  ctx.beginPath(); ctx.arc(0, -215, 24, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -196, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e7c66d';
  ctx.beginPath(); ctx.ellipse(0, -232, 42, 9, -0.04, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -240, 24, 15, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Left-side readability scrim keeps the hook legible over the landscape.
  const scrim = ctx.createLinearGradient(0, 0, 850, 0);
  scrim.addColorStop(0, 'rgba(1,28,22,0.96)');
  scrim.addColorStop(0.62, 'rgba(1,35,26,0.84)');
  scrim.addColorStop(1, 'rgba(1,35,26,0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 900, HEIGHT);

  // Brand ribbon.
  drawRoundedRect(ctx, 64, 48, 340, 44, 22);
  ctx.fillStyle = 'rgba(244,198,0,0.16)'; ctx.fill();
  ctx.strokeStyle = 'rgba(244,198,0,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 19px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('স্মার্ট কৃষি  •  ইন্টার‍্যাক্টিভ গেম', 234, 70);

  // The hook is a question, not a generic product label.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 57px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillText('আপনি কি', 66, 178);
  ctx.fillStyle = '#f5d46f';
  ctx.fillText('মাঠ পড়তে পারেন?', 66, 244);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '23px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillText('লক্ষণ চিনুন। আরও ভালো কৃষি সিদ্ধান্ত নিন।', 69, 291);

  // Three game promises, designed as a compact conversion strip.
  const chips = [
    { x: 66, w: 218, label: '০১  আলামত দেখুন' },
    { x: 294, w: 220, label: '০২  বুদ্ধিমান সিদ্ধান্ত' },
    { x: 524, w: 225, label: '০৩  মাঠ ঘুরে দেখুন' },
  ];
  for (const chip of chips) {
    drawRoundedRect(ctx, chip.x, 337, chip.w, 43, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 14px "Noto Sans Bengali", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(chip.label, chip.x + chip.w / 2, 359);
  }

  // Strong, high-contrast call to action.
  drawRoundedRect(ctx, 66, 420, 235, 64, 18);
  ctx.fillStyle = COLORS.red; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 27px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ফ্রি খেলুন  →', 183, 452);

  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '17px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('তিনটি বাংলা গেম  •  খেলতে খেলতে শিখুন', 68, 535);

  // Safe-area frame for social-feed crops.
  ctx.strokeStyle = 'rgba(244,198,0,0.58)';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, WIDTH - 24, HEIGHT - 24);

  return canvas.toBuffer('image/jpeg', { quality: 0.95, progressive: true });
}

function generateDoctorImage() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  drawGradientBackground(ctx);

  const centerX = WIDTH / 2;
  const centerY = HEIGHT / 2 - 10;

  // Title
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 64px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ধানের ডাক্তার সিমুলেশন', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('ধানের রোগ দেখুন ও সঠিক সিদ্ধান্ত নিন', centerX, centerY - 80);

  // Phase indicators
  const phases = [
    { icon: '👁', label: 'দেখুন', color: COLORS.green },
    { icon: '🔬', label: 'নির্ণয়', color: COLORS.red },
    { icon: '📏', label: 'মাপুন', color: COLORS.gold },
    { icon: '🧠', label: 'ভাবুন', color: '#2196F3' },
    { icon: '🛡', label: 'ব্যবস্থা', color: '#9C27B0' },
  ];

  phases.forEach((phase, i) => {
    const x = centerX - 280 + i * 140;
    const y = centerY - 10;

    // Phase circle
    ctx.fillStyle = phase.color;
    ctx.beginPath();
    ctx.arc(x, y, 45, 0, Math.PI * 2);
    ctx.fill();

    // Icon
    ctx.font = '32px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phase.icon, x, y + 2);

    // Label
    ctx.font = 'bold 19px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillText(phase.label, x, y + 55);
  });

  // Key features
  const features = [
    'আলামত মিলিয়ে রোগ আলাদা করুন',
    'বৃদ্ধি-পর্যায়ের সীমা বুঝুন',
    'সমন্বিত বালাই ব্যবস্থাপনা (IPM)',
    'বৈজ্ঞানিক পরামর্শ, অকারণ ওষুধ নয়',
  ];

  features.forEach((feature, i) => {
    ctx.fillStyle = COLORS.white;
    ctx.font = '21px "Noto Sans Bengali", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✓ ' + feature, centerX - 350, centerY + 100 + i * 35);
  });

  // Decorative elements
  drawRicePlant(ctx, 120, HEIGHT - 80, 1.3);
  drawRicePlant(ctx, WIDTH - 120, HEIGHT - 80, 1.3);

  // Start button
  ctx.fillStyle = COLORS.green;
  drawRoundedRect(ctx, centerX - 100, HEIGHT - 110, 200, 55, 27);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 30px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('নির্ণয় শুরু করুন', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('বিজ্ঞান ও কৃষির মিলন', centerX, HEIGHT - 35);

  return canvas.toBuffer('image/jpeg', { quality: 0.92 });
}

function generateScoutImage() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  drawGradientBackground(ctx);

  const centerX = WIDTH / 2;
  const centerY = HEIGHT / 2 - 10;

  // Title
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 64px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ধানের মাঠ গোয়েন্দা', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('মাঠে হাঁটুন, আলামত খুঁজুন', centerX, centerY - 80);

  // Feature highlights
  const highlights = [
    { icon: '🎮', text: 'কীবোর্ড / জয়স্টিক' },
    { icon: '🗺', text: 'ইঙ্গিতসহ মানচিত্র' },
    { icon: '🎒', text: 'নমুনা সংগ্রহ' },
    { icon: '🐸', text: 'উপকারী জীব চিনুন' },
    { icon: '📱', text: 'টাচ ও কীবোর্ড' },
    { icon: '♿', text: 'স্ক্রিন রিডার সহায়তা' },
  ];

  highlights.forEach((h, i) => {
    const x = centerX - 320 + (i % 3) * 320;
    const y = centerY + 20 + Math.floor(i / 3) * 80;

    // Card background
    drawRoundedRect(ctx, x - 120, y - 35, 240, 70, 16);
    ctx.fillStyle = 'rgba(0, 106, 78, 0.9)';
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '28px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.icon, x, y - 5);
    ctx.font = 'bold 16px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillText(h.text, x, y + 25);
  });

  // Field world preview (simplified)
  // Draw grid pattern
  ctx.strokeStyle = 'rgba(244, 198, 0, 0.3)';
  ctx.lineWidth = 1;
  for (let x = centerX - 200; x <= centerX + 200; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, centerY - 150);
    ctx.lineTo(x, centerY + 100);
    ctx.stroke();
  }
  for (let y = centerY - 150; y <= centerY + 100; y += 20) {
    ctx.beginPath();
    ctx.moveTo(centerX - 200, y);
    ctx.lineTo(centerX + 200, y);
    ctx.stroke();
  }

  // Player indicator
  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.arc(centerX, centerY - 20, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = '16px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('👨‍🌾', centerX, centerY - 16);

  // Sick plants
  const sickSpots = [
    { x: centerX - 140, y: centerY - 100 },
    { x: centerX + 100, y: centerY - 60 },
    { x: centerX - 60, y: centerY + 40 },
    { x: centerX + 160, y: centerY + 60 },
  ];
  sickSpots.forEach(spot => {
    ctx.fillStyle = COLORS.red;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 8, 0, Math.PI * 2);
    ctx.fill();
    // Yellow leaf indicator
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y - 12, 6, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Beneficial organisms
  const beneficials = [
    { x: 180, y: 180, icon: '🕷' },
    { x: WIDTH - 180, y: 180, icon: '🐛' },
    { x: 180, y: HEIGHT - 150, icon: '🐸' },
    { x: WIDTH - 180, y: HEIGHT - 150, icon: '🐦' },
  ];
  beneficials.forEach(b => {
    ctx.font = '28px "Noto Sans Bengali", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.icon, b.x, b.y);
  });

  // Play button
  ctx.fillStyle = COLORS.green;
  drawRoundedRect(ctx, centerX - 100, HEIGHT - 110, 200, 55, 27);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 30px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('মাঠ অনুসন্ধান করুন', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillText('সারি ধরে হাঁটুন, আলামত খুঁজুন', centerX, HEIGHT - 35);

  return canvas.toBuffer('image/jpeg', { quality: 0.92 });
}

function generateFarmerImage() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  drawGradientBackground(ctx);

  const centerX = WIDTH / 2;
  const centerY = HEIGHT / 2 - 10;

  // Title
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 64px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('স্মার্ট কৃষক ৩.০', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('সমন্বিত বালাই ব্যবস্থাপনা', centerX, centerY - 80);

  // Decision cards
  const decisions = [
    { label: 'সাংস্কৃতিক', desc: 'ইউরিয়া বন্ধ, পানি ঝরান, পটাশ দিন', color: COLORS.green, correct: true },
    { label: 'রাসায়নিক', desc: 'কপার স্প্রে (সীমিত ফল)', color: COLORS.red, correct: false },
    { label: 'জৈবিক', desc: 'উপকারী জীব ব্যবহার করুন', color: '#2196F3', correct: false },
    { label: 'যান্ত্রিক', desc: 'আক্রান্ত পাতা সরান', color: COLORS.gold, correct: false },
  ];

  decisions.forEach((d, i) => {
    const x = centerX - 330 + i * 220;
    const y = centerY + 20;

    // Card
    drawRoundedRect(ctx, x - 95, y - 70, 190, 140, 16);
    ctx.fillStyle = d.correct ? 'rgba(0, 106, 78, 0.95)' : 'rgba(214, 38, 24, 0.9)';
    ctx.fill();
    ctx.strokeStyle = d.correct ? COLORS.gold : 'rgba(244, 198, 0, 0.5)';
    ctx.lineWidth = d.correct ? 3 : 2;
    ctx.stroke();

    // Label
    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 24px "Noto Sans Bengali", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.label, x, y - 35);

    // Description
    ctx.font = '16px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillStyle = d.correct ? COLORS.gold : COLORS.white;
    // Wrap text
    const words = d.desc.split(' ');
    let line = '';
    let lineY = y + 5;
    words.forEach(word => {
      const testLine = line + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > 170 && line !== '') {
        ctx.fillText(line, x, lineY);
        line = word + ' ';
        lineY += 20;
      } else {
        line = testLine;
      }
    });
    ctx.fillText(line, x, lineY);

    // Check/X mark — keep this compact so it stays inside each card.
    ctx.font = 'bold 16px "Noto Sans Bengali", Arial, sans-serif';
    ctx.fillStyle = d.correct ? COLORS.gold : COLORS.white;
    ctx.fillText(d.correct ? '✓ ভালো পছন্দ' : '✗ এড়িয়ে চলুন', x, y + 65);
  });

  // IPM Pyramid visual
  const pyramidY = centerY + 120;
  const pyramidColors = [COLORS.green, '#2196F3', COLORS.gold, COLORS.red];
  const pyramidLabels = ['সাংস্কৃতিক (ভিত্তি)', 'জৈবিক', 'যান্ত্রিক', 'রাসায়নিক (শীর্ষ)'];
  pyramidLabels.forEach((label, i) => {
    const w = 300 - i * 50;
    const h = 30;
    const x = centerX - w / 2;
    const y = pyramidY + i * 35;

    drawRoundedRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = pyramidColors[i];
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 17px "Noto Sans Bengali", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, centerX, y + h/2 + 2);
  });

  // Decorative
  drawRicePlant(ctx, 100, HEIGHT - 80, 1.4);
  drawRicePlant(ctx, WIDTH - 100, HEIGHT - 80, 1.4);

  // Play button
  ctx.fillStyle = COLORS.green;
  drawRoundedRect(ctx, centerX - 100, HEIGHT - 110, 200, 55, 27);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 30px "Noto Sans Bengali", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('সিদ্ধান্ত নিন', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Noto Sans Bengali", Arial, sans-serif';
  ctx.fillText('আগে সাংস্কৃতিক, শেষে রাসায়নিক', centerX, HEIGHT - 35);

  return canvas.toBuffer('image/jpeg', { quality: 0.92 });
}

// Main generation
async function main() {
  const assetsDir = path.resolve(process.cwd(), 'og-assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  console.log('Generating OG images with Bangladesh colors...');

  const images = [
    { name: 'og-hub.jpg', buffer: generateHubImage() },
    { name: 'og-dhaner-daktar.jpg', buffer: generateDoctorImage() },
    { name: 'og-rice-scout.jpg', buffer: generateScoutImage() },
    { name: 'og-smart-farmer.jpg', buffer: generateFarmerImage() },
  ];

  for (const img of images) {
    const outPath = path.join(assetsDir, img.name + '.b64');
    const b64 = img.buffer.toString('base64');
    fs.writeFileSync(outPath, b64);
    console.log(`Generated: ${img.name} (${(img.buffer.length / 1024).toFixed(0)} KB)`);
  }

  console.log('All OG images generated successfully!');
  console.log('Colors used: Bangladesh Green (#006A4E), Red (#D62618), Gold (#F4C600), White');
  console.log('Bangla typography enabled when Noto Sans Bengali is available; committed .b64 assets are used in production builds');
}

main().catch(console.error);
