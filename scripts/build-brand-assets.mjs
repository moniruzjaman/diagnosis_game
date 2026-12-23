#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from 'canvas';

const root = process.cwd();
const dist = path.join(root, 'dist');
const iconSource = path.join(root, 'public', 'icons', 'app-icon.svg');
const ogSource = path.join(root, 'public', 'og', 'og-hub-v7.svg');

async function render(source, output, width, height, mime = 'image/png', quality = 0.92) {
  const svg = fs.readFileSync(source);
  const image = await loadImage(svg);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const buffer = mime === 'image/jpeg' ? canvas.toBuffer('image/jpeg', { quality, progressive: true }) : canvas.toBuffer('image/png');
  fs.writeFileSync(output, buffer);
  console.log(`brand-assets: ${path.relative(dist, output)} (${width}x${height})`);
}

if (!fs.existsSync(iconSource) || !fs.existsSync(ogSource)) {
  throw new Error('Brand SVG source assets are missing.');
}
await render(iconSource, path.join(dist, 'icons', 'apple-touch-icon.png'), 180, 180);
await render(iconSource, path.join(dist, 'icons', 'app-192.png'), 192, 192);
await render(iconSource, path.join(dist, 'icons', 'app-512.png'), 512, 512);
await render(ogSource, path.join(dist, 'og', 'og-hub-v7.jpg'), 1200, 630, 'image/jpeg', 0.88);
