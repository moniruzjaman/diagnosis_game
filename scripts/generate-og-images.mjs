#!/usr/bin/env node
/**
 * generate-og-images.mjs
 * Generates OG images for the diagnosis game using Bangladesh colors.
 * Colors: Bangladesh Green #006A4E, Red #D62618, Gold #F4C600, White #FFFFFF
 */

import { createCanvas } from 'canvas';
import fs from 'node:fs';
import path from 'node:path';

const WIDTH = 1200;
const HEIGHT = 630;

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
  ctx.font = `bold ${fontSize}px "Arial", sans-serif`;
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

  // Editorial, high-contrast composition designed for a 1200x630 social card.
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  gradient.addColorStop(0, '#022c22');
  gradient.addColorStop(0.58, '#075c43');
  gradient.addColorStop(1, '#013b2c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Restrained field-line texture keeps the background atmospheric, not noisy.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= WIDTH; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, WIDTH, 9);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, HEIGHT - 9, WIDTH, 9);

  // Brand and headline: large type remains readable in compact social previews.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('KRISHIAI', 72, 62);
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 48px Arial, sans-serif';
  ctx.fillText('AGRICULTURE LEARNING', 72, 125);
  ctx.fillText('GAME HUB', 72, 178);
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '24px Arial, sans-serif';
  ctx.fillText('Three interactive Bengali learning games', 74, 220);

  const cards = [
    { x: 72, number: '01', title: 'RICE DOCTOR', subtitle: 'Observe • Diagnose • Decide', accent: '#F4C600' },
    { x: 435, number: '02', title: 'SMART FARMER 3.0', subtitle: 'Practice better farm decisions', accent: '#63D6A2' },
    { x: 798, number: '03', title: 'RICE FIELD SCOUT', subtitle: 'Explore • Find • Learn', accent: '#FF806F' },
  ];

  for (const card of cards) {
    drawRoundedRect(ctx, card.x, 278, 330, 208, 22);
    ctx.fillStyle = 'rgba(0, 25, 18, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = card.accent;
    ctx.beginPath();
    ctx.arc(card.x + 48, 328, 25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#022c22';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.number, card.x + 48, 334);

    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 25px Arial, sans-serif';
    ctx.fillText(card.title, card.x + 28, 397);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '17px Arial, sans-serif';
    ctx.fillText(card.subtitle, card.x + 28, 440);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('PLAY  •  LEARN  •  DIAGNOSE', WIDTH / 2, 548);

  return canvas.toBuffer('image/jpeg', { quality: 0.94, progressive: true });
}

function generateDoctorImage() {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  drawGradientBackground(ctx);

  const centerX = WIDTH / 2;
  const centerY = HEIGHT / 2 - 10;

  // Title
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 64px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Dhaner Daktar Simulation', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Arial", sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('Rice Doctor - Bacterial Leaf Blight Diagnosis', centerX, centerY - 80);

  // Phase indicators
  const phases = [
    { icon: '👁', label: 'Observe', color: COLORS.green },
    { icon: '🔬', label: 'Diagnose', color: COLORS.red },
    { icon: '📏', label: 'Measure', color: COLORS.gold },
    { icon: '🧠', label: 'Think', color: '#2196F3' },
    { icon: '🛡', label: 'Act', color: '#9C27B0' },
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
    ctx.font = '32px "Arial", sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phase.icon, x, y + 2);

    // Label
    ctx.font = 'bold 19px "Arial", sans-serif';
    ctx.fillText(phase.label, x, y + 55);
  });

  // Key features
  const features = [
    'Differential Diagnosis: Blast vs BLS vs Sheath Blight',
    'Growth-Stage ETL Thresholds (IRRI/CABI)',
    'IPM Pyramid: Cultural > Biological > Chemical',
    'No Effective Bactericides - Science-Based Advice',
  ];

  features.forEach((feature, i) => {
    ctx.fillStyle = COLORS.white;
    ctx.font = '21px "Arial", sans-serif';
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
  ctx.font = 'bold 30px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('START DIAGNOSIS', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Science Meets Farming', centerX, HEIGHT - 35);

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
  ctx.font = 'bold 64px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Rice Field Scout', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Arial", sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('Minecraft-Style Field Exploration', centerX, centerY - 80);

  // Feature highlights
  const highlights = [
    { icon: '🎮', text: 'WASD / Joystick Controls' },
    { icon: '🗺', text: 'Minimap with Hint Beacon' },
    { icon: '🎒', text: 'Hotbar Sample Collection' },
    { icon: '🐸', text: '7 Beneficial Organisms' },
    { icon: '📱', text: 'Touch & Keyboard Ready' },
    { icon: '♿', text: 'Screen Reader Support' },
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

    ctx.font = '28px "Arial", sans-serif';
    ctx.fillStyle = COLORS.white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.icon, x, y - 5);
    ctx.font = 'bold 16px "Arial", sans-serif';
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
  ctx.font = '16px "Arial", sans-serif';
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
    ctx.font = '28px "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.icon, b.x, b.y);
  });

  // Play button
  ctx.fillStyle = COLORS.green;
  drawRoundedRect(ctx, centerX - 100, HEIGHT - 110, 200, 55, 27);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.font = 'bold 30px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXPLORE FIELD', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Arial", sans-serif';
  ctx.fillText('Walk the Rows. Spot the Signs.', centerX, HEIGHT - 35);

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
  ctx.font = 'bold 64px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Smart Farmer 3.0', centerX, centerY - 130);

  // Subtitle
  ctx.font = '32px "Arial", sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('IPM Decision Making Game', centerX, centerY - 80);

  // Decision cards
  const decisions = [
    { label: 'Cultural', desc: 'Stop Urea, Drain Water, Add Potash', color: COLORS.green, correct: true },
    { label: 'Chemical', desc: 'Copper Spray (Limited Effect)', color: COLORS.red, correct: false },
    { label: 'Biological', desc: 'Pseudomonas fluorescens', color: '#2196F3', correct: false },
    { label: 'Mechanical', desc: 'Remove Infected Leaves', color: COLORS.gold, correct: false },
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
    ctx.font = 'bold 24px "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.label, x, y - 35);

    // Description
    ctx.font = '16px "Arial", sans-serif';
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
    ctx.font = 'bold 16px "Arial", sans-serif';
    ctx.fillStyle = d.correct ? COLORS.gold : COLORS.white;
    ctx.fillText(d.correct ? '✓ APPROVED' : '✗ NOT RECOMMENDED', x, y + 65);
  });

  // IPM Pyramid visual
  const pyramidY = centerY + 120;
  const pyramidColors = [COLORS.green, '#2196F3', COLORS.gold, COLORS.red];
  const pyramidLabels = ['Cultural (Base)', 'Biological', 'Mechanical', 'Chemical (Top)'];
  pyramidLabels.forEach((label, i) => {
    const w = 300 - i * 50;
    const h = 30;
    const x = centerX - w / 2;
    const y = pyramidY + i * 35;

    drawRoundedRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = pyramidColors[i];
    ctx.fill();

    ctx.fillStyle = COLORS.white;
    ctx.font = 'bold 17px "Arial", sans-serif';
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
  ctx.font = 'bold 30px "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAKE DECISIONS', centerX, HEIGHT - 85);

  // Tagline
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'italic 24px "Arial", sans-serif';
  ctx.fillText('Cultural First. Chemical Last.', centerX, HEIGHT - 35);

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
  console.log('No Bangla fonts used - English text only for reliable rendering');
}

main().catch(console.error);
