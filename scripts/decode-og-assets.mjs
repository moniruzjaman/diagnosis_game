#!/usr/bin/env node
/**
 * decode-og-assets.mjs
 * Decodes the base64-encoded social preview images in og-assets/ into
 * dist/og/ so the build output carries real JPEG files at /og/*.jpg.
 *
 * The previews are stored as .b64 text so the repository stays text-only;
 * this script turns them back into binary assets after every `vite build`.
 */
import fs from 'node:fs';
import path from 'node:path';

const assetsDir = path.resolve(process.cwd(), 'og-assets');
const outDir = path.resolve(process.cwd(), 'dist', 'og');
// Versioned output names (og-hub.jpg.b64 -> og-hub-v6.jpg) keep the served
// URL query-string free — some social crawlers (notably WhatsApp) refuse to
// fetch og:image URLs that carry a query string, and a fresh filename also
// defeats any previously cached broken preview.
const OG_VERSION = 'v7';

fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.b64'));
if (files.length === 0) {
  console.error('decode-og-assets: no .b64 assets found in og-assets/ — nothing to decode.');
  process.exit(1);
}

let total = 0;
for (const file of files) {
  const b64 = fs.readFileSync(path.join(assetsDir, file), 'utf8').trim();
  const bin = Buffer.from(b64, 'base64');
  if (bin.length < 1024 || bin[0] !== 0xff || bin[1] !== 0xd8) {
    console.error(`decode-og-assets: ${file} did not decode to a valid JPEG — aborting.`);
    process.exit(1);
  }
  const outName = file.replace(/\.b64$/, '').replace(/\.jpg$/, `-${OG_VERSION}.jpg`);
  fs.writeFileSync(path.join(outDir, outName), bin);
  total += bin.length;
  console.log(`decode-og-assets: dist/og/${outName} (${(bin.length / 1024).toFixed(0)} KB)`);
}
console.log(`decode-og-assets: done — ${files.length} preview images, ${(total / 1024).toFixed(0)} KB total.`);
