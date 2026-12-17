/**
 * src/field-world.tsx — Minecraft-style walkable rice field for the Observe
 * phase (ধানের ডাক্তার সিমুলেশন).
 *
 * A canvas tile-world (soil paths, bunds, a water canal, rice rows and blocky
 * trees) the player explores as a blocky farmer:
 *   • WASD / arrow keys on desktop, on-screen joystick + inspect button on touch
 *   • sick plants show a subtle yellowing only when you get close — walk the
 *     rows, then press E (or the পরীক্ষা button) to collect a sample
 *   • flavour objects (frog, weed, snail eggs, fish splash, dragonfly, bird, spider) teach IPM facts,
 *     worth no score
 *   • Minecraft-flavoured HUD: hotbar of collected samples, minimap, drifting
 *     blocky clouds, and a hint beacon (light pillar) over the nearest
 *     unfound sample whenever a hint is spent
 *
 * Score/findings contract is unchanged: the parent still adds 20 points and
 * the same summary finding when every hotspot is collected.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Sprout, MousePointerClick } from 'lucide-react';
import { playSound } from './sound';

export type FieldDifficulty = 'easy' | 'medium' | 'hard';

// --- world geometry ---
// Rotate the tile grid itself: portrait mobile, landscape desktop.
const TILE = 56;
const PATH = 0, BUND = 1, WATER = 2, PLANT = 3, TREE = 4;
const isSolid = (t: number) => t === WATER || t === PLANT || t === TREE;
function orientPoint(point: { x: number; y: number }, portrait: boolean) {
  return portrait ? point : { x: point.y, y: point.x };
}
function buildMap(portrait: boolean): number[][] {
  const width = portrait ? 16 : 26, height = portrait ? 26 : 16;
  const g: number[][] = [];
  for (let y = 0; y < height; y++) {
    const row: number[] = [];
    for (let x = 0; x < width; x++) row.push(x === 0 || y === 0 || x === width - 1 || y === height - 1 ? BUND : PATH);
    g.push(row);
  }
  if (portrait) {
    for (let y = 1; y < height - 1; y++) g[y][7] = y === 12 || y === 13 ? PATH : WATER;
    for (const x of [2, 4, 9, 11, 13]) for (let y = 2; y <= 23; y += 2) g[y][x] = PLANT;
    for (const [x, y] of [[1, 1], [14, 1], [1, 24], [14, 24]] as const) g[y][x] = TREE;
  } else {
    for (let x = 1; x < width - 1; x++) g[7][x] = x === 12 || x === 13 ? PATH : WATER;
    for (const y of [2, 4, 9, 11, 13]) for (let x = 2; x <= 23; x += 2) g[y][x] = PLANT;
    for (const [x, y] of [[1, 1], [24, 1], [1, 14], [24, 14]] as const) g[y][x] = TREE;
  }
  return g;
}
const SYMPTOM_INFO: Record<number, { title: string; text: string }> = {
  2: { title: 'প্রাথমিক পর্যায়ে V-আকৃতির হলুদ দাগ', text: 'পাতার কিনারা থেকে শুরুরelingen ঢেউখেলানো হলুদ দাগ নিচের দিকে ছড়িয়েছে — ব্যাকটেরিয়া জনিত ধসা রোগ (BLB, Xanthomonas oryzae pv. oryzae) এর প্রাথমিক লক্ষণ। নমুনা সংগ্রহ করা হলো!' },
  7: { title: 'পাতার কিনারায় ঢেউখেলানো হলুদ দাগ', text: 'পাতার কিনারা বরাবর পানি-ভেজা হলুদ সীমানা, দাগ নিচের দিকে এগিয়েছে — BLB-এর класиিক লক্ষণ। নমুনা সংগ্রহ করা হলো!' },
  12: { title: 'পরिपক্ক পর্যায়ে পাতা পুরো শুকিয়ে যাওয়া', text: 'দাগ পাতার অধিকাংশ ভাগ আড়াল করেছে, পাতা শুখিয়ে নিঝে গেছে — BLB-এর আক্রান্ত পর্যায়। শীর্ষের পাতা সবচেয়ে বেশি আক্রান্ত। নমুনা সংগ্রহ করা হলো!' },
  18: { title: 'সকালে পাতার ডগায় ব্যাকটেরিয়াল রস (Ooze)', text: 'সকালে পাতার ডগায় আঠালো, পানির ফেনা-ফেনালো বিন্দু (ব্যাকটেরিয়াল রস) দেখা যাচ্ছে — এটি BLB-এর নির্দিষ্ট শনাক্তকারী। নমুনা সংগ্রহ করা হলো!' },
  24: { title: 'নিচের পাতা থেকে শীর্ষে ছড়ানো', text: 'নিচের পুরানো পাতা আগে আক্রান্ত হয়ে শুকিয়েছে, এখন শীর্ষের নতুন পাতাও আক্রান্ত হচ্ছে — রোগ উপরের দিকে ছড়াচ্ছে। নমুনা সংগ্রহ করা হলো!' },
};

const FLAVOR_SPOTS: { id: string; x: number; y: number; title: string; text: string }[] = [
  { id: 'frog', x: 6, y: 21, title: 'ধানক্ষেতের ব্যাঙ', text: 'ধানক্ষেতের কিছু ব্যাঙ পোকামাকড় ও অন্যান্য ছোট প্রাণী খায়; খাদ্যতালিকা প্রজাতি ও পরিবেশভেদে বদলায়। নির্দিষ্ট সংখ্যক পোকা খাওয়ার দাবি এখানে করা হচ্ছে না। অপ্রয়োজনীয় কীটনাশক ব্যবহার কমিয়ে উপকারী প্রাণী সংরক্ষণ করুন।' },
  { id: 'weed', x: 10, y: 5, title: 'শামা/বার্নইয়ার্ডগ্রাস (Echinochloa crus-galli)', text: 'এটি ধানক্ষেতের একটি আগাছা; ধানের সঙ্গে আলো, পানি ও পুষ্টির জন্য প্রতিযোগিতা করতে পারে। এখানে BLB-এর বিকল্প পোষক হিসেবে দাবি করা হচ্ছে না। ফসলের পর্যায় ও স্থানীয় পরামর্শ অনুযায়ী আগাছা দমন করুন।' },
  { id: 'snail', x: 12, y: 9, title: 'গোলাপি ডিমের গোছা (Pomacea spp. হতে পারে)', text: 'গোলাপি ডিমের গোছা Pomacea গণের apple snail-এর হতে পারে; শুধু ডিম দেখে নির্দিষ্ট প্রজাতি নিশ্চিত করবেন না। এদের কিছু প্রজাতি কচি ধানের চারা ক্ষতিগ্রস্ত করে। স্থানীয় কৃষি/মৎস্য দপ্তরের নির্দেশনা মেনে নিরাপদভাবে শনাক্ত ও ব্যবস্থাপনা করুন; ডিম খালি হাতে ধরবেন না।' },
  { id: 'fish', x: 7.6, y: 12.5, title: 'ধানক্ষেতের খালে মাছ', text: 'ধানক্ষেতের জলজ পরিবেশে মাছ থাকতে পারে এবং কিছু মাছ জলজ অমেরুদণ্ডী প্রাণী খায়। মাছ দেখা গেলেই পানির গুণমান ভালো—এমন সিদ্ধান্ত নেওয়া যায় না। ধান-মাছ চাষে পানি ব্যবস্থাপনা স্থানীয় কারিগরি পরামর্শ অনুযায়ী করুন।' },
  { id: 'dragonfly', x: 3, y: 16, title: 'ফড়িং (Odonata)', text: 'ফড়িংয়ের জলজ নিম্ফ মশার লার্ভাসহ ছোট জলজ প্রাণী শিকার করে; পূর্ণাঙ্গ ফড়িং উড়ন্ত ছোট পোকা ধরে। শিকার ও খাদ্যতালিকা প্রজাতি ও পরিবেশভেদে বদলায়—নির্দিষ্ট দৈনিক শিকারের সংখ্যা এখানে দাবি করা হচ্ছে না। উপকারী শিকারি প্রাণী সংরক্ষণ করুন।' },
  { id: 'bird', x: 1, y: 8, title: 'ধানক্ষেতের পাখি', text: 'কিছু পাখি পোকামাকড়সহ নানা খাদ্য গ্রহণ করে; খাদ্যাভ্যাস প্রজাতিভেদে আলাদা। শুধু পাখি দেখা দিয়ে বালাই নিয়ন্ত্রণের মাত্রা বোঝা যায় না। অপ্রয়োজনীয় কীটনাশক এড়িয়ে পাখি ও অন্যান্য উপকারী প্রাণীর আবাস রক্ষা করুন।' },
  { id: 'spider', x: 5, y: 3, title: 'মাকড়সা (প্রাকৃতিক শিকারি)', text: 'ধানক্ষেতে থাকা কিছু মাকড়সা জাল বা সক্রিয় শিকারের মাধ্যমে ছোট পোকা ধরে। কোন পোকা কতটা খায় তা প্রজাতি, আকার ও পরিবেশভেদে বদলায়; নির্দিষ্ট মাসিক সংখ্যার দাবি এখানে করা হচ্ছে না। অপ্রয়োজনীয় কীটনাশক উপকারী মাকড়সার ক্ষতি করতে পারে।' }
];

// drifting blocky clouds (deterministic)
const CLOUDS = [0, 1, 2, 3, 4].map((i) => ({
  x: (i * 7.3 + 2) % (MAP_W + 6),
  y: 1.2 + (i % 3) * 1.6,
  w: 3 + (i % 3) * 1.4,
  speed: 0.5 + (i % 4) * 0.22,
}));

const tileHash = (x: number, y: number): number => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const dist2 = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

interface FieldWorldProps {
  difficulty: FieldDifficulty;
  hotspots: number[];
  soundEnabled: boolean;
  hintsUsed: number;
  onSymptomFound: (id: number) => void;
  onFieldDiscovery: (title: string, text: string) => void;
}

interface PopupInfo { title: string; text: string }

export function FieldWorld({ difficulty, hotspots, soundEnabled, hintsUsed, onSymptomFound, onFieldDiscovery }: FieldWorldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [touchMode] = useState(() => typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window));
  const [items, setItems] = useState<number[]>([]);
  const [popup, setPopup] = useState<PopupInfo | null>(null);
  const [flavorToast, setFlavorToast] = useState<PopupInfo | null>(null);

  // mutable world state (kept out of React state for the 60fps loop)
  const playerRef = useRef({ x: 5.5, y: 12.5, dir: 1, walkPhase: 0, velocityX: 0, velocityY: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const joyRef = useRef({ x: 0, y: 0 });
  const viewRef = useRef({ w: 800, h: 450, dpr: 1 });
  const camRef = useRef({ x: 0, y: 0 });
  const mapRef = useRef<number[][]>(buildMap());
  const foundRef = useRef<Set<number>>(new Set());
  const flavorFoundRef = useRef<Set<string>>(new Set());
  const beaconRef = useRef<{ x: number; y: number; until: number } | null>(null);
  const floatsRef = useRef<{ x: number; y: number; t0: number; text: string }[]>([]);
  const lastWalkRef = useRef(0);
  const propsRef = useRef({ hotspots, soundEnabled, touchMode, onSymptomFound, onFieldDiscovery });
  propsRef.current = { hotspots, soundEnabled, touchMode, onSymptomFound, onFieldDiscovery };
  const flavorTimerRef = useRef<number | null>(null);

  // hint → beacon over the nearest unfound sample (light pillar, 6s)
  const hintsUsedRef = useRef(hintsUsed);
  useEffect(() => {
    if (hintsUsed > hintsUsedRef.current) {
      const p = playerRef.current;
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        const d = dist2(p.x, p.y, s.x + 0.5, s.y + 0.5);
        if (d < bestD) { bestD = d; best = { x: s.x + 0.5, y: s.y + 0.5 }; }
      }
      if (best) beaconRef.current = { x: best.x, y: best.y, until: performance.now() + 6000 };
    }
    hintsUsedRef.current = hintsUsed;
  }, [hintsUsed]);

  const interact = () => {
    if (popup) return;
    const p = playerRef.current;
    let bestKind: 'sick' | 'flavor' | null = null;
    let bestId: number | string = '';
    let bestD = Infinity;
    for (const id of propsRef.current.hotspots) {
      if (foundRef.current.has(id)) continue;
      const s = SICK_SPOTS[id];
      const d = dist2(p.x, p.y, s.x + 0.5, s.y + 0.5);
      if (d < 1.45 && d < bestD) { bestD = d; bestKind = 'sick'; bestId = id; }
    }
    for (const f of FLAVOR_SPOTS) {
      if (flavorFoundRef.current.has(f.id)) continue;
      const d = dist2(p.x, p.y, f.x, f.y);
      if (d < 1.45 && d < bestD) { bestD = d; bestKind = 'flavor'; bestId = f.id; }
    }
    if (!bestKind) return;
    if (bestKind === 'sick') {
      const id = bestId as number;
      foundRef.current.add(id);
      const spot = SICK_SPOTS[id];
      floatsRef.current.push({ x: spot.x + 0.5, y: spot.y, t0: performance.now(), text: '✓ নমুনা সংগ্রহ' });
      setItems((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setPopup(SYMPTOM_INFO[id]);
      playSound('success', propsRef.current.soundEnabled);
      propsRef.current.onSymptomFound(id);
      propsRef.current.onFieldDiscovery(SYMPTOM_INFO[id].title, SYMPTOM_INFO[id].text);
    } else {
      const f = FLAVOR_SPOTS.find((s) => s.id === bestId)!;
      flavorFoundRef.current.add(f.id);
      floatsRef.current.push({ x: f.x, y: f.y - 0.6, t0: performance.now(), text: '👀 পরীক্ষা' });
      setFlavorToast({ title: f.title, text: f.text });
      playSound('click', propsRef.current.soundEnabled);
      propsRef.current.onFieldDiscovery(f.title, f.text);
      if (flavorTimerRef.current) window.clearTimeout(flavorTimerRef.current);
      flavorTimerRef.current = window.setTimeout(() => setFlavorToast(null), 5000);
    }
  };

  // --- input, sizing and the render loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) return;

    const solidAt = (tx: number, ty: number): boolean => {
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
      return isSolid(mapRef.current[ty][tx]);
    };
    const blocked = (x: number, y: number): boolean => {
      const r = 0.3;
      return solidAt(Math.floor(x - r), Math.floor(y - r)) || solidAt(Math.floor(x + r), Math.floor(y - r))
        || solidAt(Math.floor(x - r), Math.floor(y + r)) || solidAt(Math.floor(x + r), Math.floor(y + r));
    };

    const resize = () => {
      // Lower backing-store resolution on touch devices to reduce fill-rate and memory cost.
      const dpr = Math.min(window.devicePixelRatio || 1, touchMode ? 1.5 : 2);
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      viewRef.current = { w, h, dpr };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onKeyDown = (e: KeyboardEvent) => {
      const c = e.code;
      if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
      if (c === 'KeyE' || c === 'Space' || c === 'Enter') { interact(); return; }
      keysRef.current.add(c);
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    const onBlur = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // tiny test hook (teleport + position) used by the Playwright smoke test
    (window as unknown as Record<string, unknown>).__fieldWorldTest = {
      tp: (tx: number, ty: number) => { playerRef.current.x = tx; playerRef.current.y = ty; },
      pos: () => ({ x: playerRef.current.x, y: playerRef.current.y }),
    };

    let raf = 0;
    let last = performance.now();

    const drawTile = (x: number, y: number, t: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const h = tileHash(x, y);
      if (t === WATER) {
        const waveOffset = Math.sin(now / 400 + x * 1.7 + y) * 4;
        const waveOffset2 = Math.cos(now / 500 + x * 2.1 - y) * 2;
        
        // Deep water base
        ctx.fillStyle = '#1e4d8a';
        ctx.fillRect(px, py, TILE, TILE);
        
        // Animated water surface
        ctx.fillStyle = 'rgba(80, 160, 220, 0.4)';
        ctx.fillRect(px + 8 + waveOffset, py + 14, 14, 3);
        ctx.fillRect(px + 30 - waveOffset, py + 34, 16, 3);
        
        // Secondary wave
        ctx.fillStyle = 'rgba(100, 180, 240, 0.3)';
        ctx.fillRect(px + 12 + waveOffset2, py + 8, 10, 2);
        ctx.fillRect(px + 28 - waveOffset2, py + 42, 12, 2);
        
        // Water edge highlight
        ctx.strokeStyle = 'rgba(140, 200, 240, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py + 2 + Math.sin(now/300 + x)*1.5);
        ctx.lineTo(px + TILE, py + 2 + Math.sin(now/300 + x + 1)*1.5);
        ctx.stroke();
        return;
      }
      const base = t === BUND ? '#b5834a' : '#a5713f';
      ctx.fillStyle = base;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = t === BUND ? '#c89a5f' : '#96622f';
      for (let i = 0; i < 3; i++) {
        const hx = tileHash(x * 3 + i, y * 7 + i);
        const hy = tileHash(x * 5 + i, y * 11 + i);
        ctx.fillRect(px + 4 + hx * (TILE - 12), py + 4 + hy * (TILE - 12), 5, 3);
      }
      if (t === BUND) { ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(px, py, TILE, 4); }
      void h;
    };

    const drawPlant = (x: number, y: number, sickNear: boolean, sickId: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const c1 = sickNear ? '#c9a83a' : '#57b657';
      const c2 = sickNear ? '#a98b2c' : '#3f9a3f';
      const c3 = sickNear ? '#8a7020' : '#2f7d32';
      
      // Subtle sway animation for plants
      const swayOffset = Math.sin(now / 800 + x * 1.3 + y * 0.7) * 1.5;
      
      ctx.fillStyle = c3; 
      ctx.fillRect(px + 6 + swayOffset, py + 30, 44, 20);
      ctx.fillStyle = c2; 
      ctx.fillRect(px + 12 + swayOffset, py + 18, 32, 14);
      ctx.fillStyle = c1; 
      ctx.fillRect(px + 17 + swayOffset, py + 6, 22, 14);
      ctx.fillStyle = '#2f7d32'; 
      ctx.fillRect(px + 26 + swayOffset, py + 20, 5, 30);
      
      if (sickNear) {
        // Pulsing symptom indicators
        const pulse = 0.5 + 0.5 * Math.sin(now / 300 + sickId * 10);
        ctx.fillStyle = `rgba(122, 69, 28, ${pulse})`;
        ctx.fillRect(px + 20 + swayOffset, py + 10, 4, 3);
        ctx.fillRect(px + 30 + swayOffset, py + 24, 5, 3);
        ctx.fillRect(px + 14 + swayOffset, py + 34, 4, 3);
      }
    };

    const drawTree = (x: number, y: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const sway = Math.sin(now / 1200 + x * 2 + y) * 2;
      ctx.fillStyle = '#6b4226'; 
      ctx.fillRect(px + 24 + sway, py + 30, 10, 22);
      ctx.fillStyle = '#2e7d32'; 
      ctx.fillRect(px + 8 + sway, py + 6, 42, 30);
      ctx.fillStyle = '#3f9a3f'; 
      ctx.fillRect(px + 14 + sway, py + 0, 30, 12);
    };

    const drawFlavor = (f: typeof FLAVOR_SPOTS[number], now: number) => {
      const px = f.x * TILE, py = f.y * TILE;
      ctx.save();
      if (f.id === 'frog') {
        const hop = Math.abs(Math.sin(now / 600)) * 3;
        ctx.fillStyle = '#4caf50';
        ctx.beginPath(); 
        ctx.ellipse(px + 14, py + 40 - hop, 12, 8, 0, 0, Math.PI * 2); 
        ctx.fill();
        ctx.fillStyle = '#0b3d0b';
        ctx.fillRect(px + 8, py + 34 - hop, 3, 3); 
        ctx.fillRect(px + 16, py + 34 - hop, 3, 3);
      } else if (f.id === 'weed') {
        ctx.strokeStyle = '#5aa64a'; 
        ctx.lineWidth = 3;
        for (const [dx, dy] of [[-6, 0], [0, -4], [6, 0]] as const) {
          const sway = Math.sin(now / 700 + dx) * 1.5;
          ctx.beginPath(); 
          ctx.moveTo(px + 16 + dx + sway, py + 44); 
          ctx.quadraticCurveTo(px + 16 + dx + sway, py + 30, px + 16 + dx + dy * 0.2 + sway, py + 24); 
          ctx.stroke();
        }
      } else if (f.id === 'snail') {
        ctx.fillStyle = '#f2c9cf';
        for (const [dx, dy] of [[0, 0], [7, 2], [3, 6], [9, 7], [1, -5]] as const) {
          const bob = Math.sin(now / 1000 + dx * 0.5) * 1;
          ctx.beginPath(); 
          ctx.arc(px + 12 + dx, py + 38 + dy + bob, 3, 0, Math.PI * 2); 
          ctx.fill();
        }
      } else if (f.id === 'fish') {
        const swimX = Math.sin(now / 500) * 4;
        const swimY = Math.cos(now / 700) * 2;
        ctx.strokeStyle = 'rgba(220,240,255,0.8)'; 
        ctx.lineWidth = 2;
        const r = 6 + Math.sin(now / 300) * 3;
        ctx.beginPath(); 
        ctx.arc(px + swimX, py + swimY, r, 0, Math.PI * 2); 
        ctx.stroke();
        ctx.beginPath(); 
        ctx.arc(px + swimX, py + swimY, r + 8, 0, Math.PI * 2); 
        ctx.stroke();
        ctx.fillStyle = '#264d33';
        ctx.beginPath(); 
        ctx.ellipse(px + swimX, py + swimY, 8, 4, 0, 0, Math.PI * 2); 
        ctx.fill();
      } else if (f.id === 'dragonfly') {
        const wingFlap = Math.sin(now / 100) * 0.5;
        const flyX = Math.sin(now / 800) * 6;
        const flyY = Math.cos(now / 1000) * 3;
        // Body
        ctx.fillStyle = '#2d5a8a';
        ctx.beginPath();
        ctx.ellipse(px + 14 + flyX, py + 30 + flyY, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.fillStyle = 'rgba(200, 240, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(px + 10 + flyX, py + 26 + flyY, 8, 12 * (1 + wingFlap), -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px + 18 + flyX, py + 26 + flyY, 8, 12 * (1 + wingFlap), 0.5, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(px + 11 + flyX, py + 29 + flyY, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + 17 + flyX, py + 29 + flyY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.id === 'bird') {
        const wing = Math.abs(Math.sin(now / 200)) * 0.8;
        const birdX = Math.sin(now / 1500) * 10;
        ctx.fillStyle = '#3d3d3d';
        // Body
        ctx.beginPath();
        ctx.ellipse(px + 14 + birdX, py + 22, 7, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.beginPath();
        ctx.moveTo(px + 14 + birdX, py + 22);
        ctx.quadraticCurveTo(px + 4 + birdX, py + 15 - wing * 8, px + 14 + birdX, py + 22);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 14 + birdX, py + 22);
        ctx.quadraticCurveTo(px + 24 + birdX, py + 15 - wing * 8, px + 14 + birdX, py + 22);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(px + 19 + birdX, py + 21, 3, 0, Math.PI * 2);
        ctx.fill();
        // Beak
        ctx.fillStyle = '#e6b800';
        ctx.beginPath();
        ctx.moveTo(px + 22 + birdX, py + 21);
        ctx.lineTo(px + 25 + birdX, py + 22);
        ctx.lineTo(px + 22 + birdX, py + 23);
        ctx.fill();
      } else if (f.id === 'spider') {
        const pulse = Math.sin(now / 500) * 0.5;
        ctx.strokeStyle = '#8a8a8a';
        ctx.lineWidth = 1.5;
        // Web
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(px + 14, py + 35);
          ctx.lineTo(px + 14 + Math.cos(angle) * 20, py + 35 + Math.sin(angle) * 12);
          ctx.stroke();
        }
        for (let r = 5; r <= 18; r += 5) {
          ctx.beginPath();
          ctx.ellipse(px + 14, py + 35, r, r * 0.6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Spider
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.ellipse(px + 14, py + 35, 4 + pulse, 3 + pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        // Legs
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(px + 14, py + 35);
          ctx.lineTo(px + 14 + Math.cos(angle) * 8, py + 35 + Math.sin(angle) * 5);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const frameInterval = touchMode ? 1000 / 30 : 1000 / 60;
    const draw = (now: number) => {
      // Keep the simulation responsive while avoiding unnecessary mobile redraws.
      if (now - last < frameInterval) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h, dpr } = viewRef.current;

      // --- update player with smooth acceleration ---
      const k = keysRef.current;
      let vx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      let vy = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
      vx += joyRef.current.x; 
      vy += joyRef.current.y;
      const len = Math.hypot(vx, vy);
      const p = playerRef.current;
      
      // A field scout should move at a farmer's walking pace, not a game-runner pace.
      // Lower top speed and gentler acceleration keep movement deliberate on both
      // keyboard and touch joystick controls.
      const ACCEL = 8;
      const DECEL = 6;
      const MAX_SPEED = 2.4;
      
      if (len > 0.15) {
        const targetVx = (vx / len) * MAX_SPEED;
        const targetVy = (vy / len) * MAX_SPEED;
        p.velocityX += (targetVx - p.velocityX) * ACCEL * dt;
        p.velocityY += (targetVy - p.velocityY) * ACCEL * dt;
        if (vx !== 0) p.dir = vx > 0 ? 1 : -1;
        p.walkPhase += dt * 6.2;
        const snd = propsRef.current.soundEnabled;
        if (snd && now - lastWalkRef.current > 520) { lastWalkRef.current = now; playSound('walk', true); }
      } else {
        p.velocityX *= Math.max(0, 1 - DECEL * dt);
        p.velocityY *= Math.max(0, 1 - DECEL * dt);
        p.walkPhase = 0;
      }
      
      const nx = p.x + p.velocityX * dt;
      const ny = p.y + p.velocityY * dt;
      if (!blocked(nx, p.y)) p.x = nx;
      if (!blocked(p.x, ny)) p.y = ny;
      
      p.x = Math.max(0.4, Math.min(MAP_W - 0.4, p.x));
      p.y = Math.max(0.4, Math.min(MAP_H - 0.4, p.y));

      // --- camera with slight lag for cinematic feel ---
      const mapPxW = MAP_W * TILE, mapPxH = MAP_H * TILE;
      const targetCamX = mapPxW <= w ? (mapPxW - w) / 2 : Math.max(0, Math.min(p.x * TILE - w / 2, mapPxW - w));
      const targetCamY = mapPxH <= h ? (mapPxH - h) / 2 : Math.max(0, Math.min(p.y * TILE - h / 2, mapPxH - h));
      camRef.current.x += (targetCamX - camRef.current.x) * Math.min(1, dt * 8);
      camRef.current.y += (targetCamY - camRef.current.y) * Math.min(1, dt * 8);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(-camRef.current.x, -camRef.current.y);

      // visible tile range
      const x0 = Math.max(0, Math.floor(camRef.current.x / TILE) - 1), x1 = Math.min(MAP_W - 1, Math.ceil((camRef.current.x + w) / TILE) + 1);
      const y0 = Math.max(0, Math.floor(camRef.current.y / TILE) - 1), y1 = Math.min(MAP_H - 1, Math.ceil((camRef.current.y + h) / TILE) + 1);

      // ground
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) drawTile(x, y, mapRef.current[y][x], now);
      }

      // cloud shadows (under everything else)
      for (const c of CLOUDS) {
        const cx = (c.x + c.speed * now / 10000) % (MAP_W + 6) * TILE;
        const cy = c.y * TILE;
        ctx.fillStyle = 'rgba(10,25,15,0.12)';
        ctx.fillRect(cx + 26, cy + 66, c.w * TILE * 0.9, TILE * 0.8);
      }

      // sick tint reveal (close range) + plants + flags
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (mapRef.current[y][x] !== PLANT) continue;
          let sickId = -1;
          for (const id of propsRef.current.hotspots) {
            const s = SICK_SPOTS[id];
            if (s.x === x && s.y === y) { sickId = id; break; }
          }
          const sickNear = sickId >= 0 && !foundRef.current.has(sickId)
            && dist2(p.x, p.y, x + 0.5, y + 0.5) < 2.9;
          drawPlant(x, y, sickNear, sickId, now);
          if (sickId >= 0 && foundRef.current.has(sickId)) {
            // collected flag with animation
            const flagWave = Math.sin(now / 400 + sickId) * 3;
            ctx.fillStyle = '#e2b13c'; 
            ctx.fillRect(x * TILE + 44, y * TILE + 10 + flagWave, 3, 30);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.moveTo(x * TILE + 47, y * TILE + 12 + flagWave);
            ctx.lineTo(x * TILE + 62, y * TILE + 18 + flagWave);
            ctx.lineTo(x * TILE + 47, y * TILE + 24 + flagWave);
            ctx.closePath(); 
            ctx.fill();
          }
        }
      }

      // trees + flavour objects
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) if (mapRef.current[y][x] === TREE) drawTree(x, y, now);
      }
      for (const f of FLAVOR_SPOTS) {
        if (!flavorFoundRef.current.has(f.id)) drawFlavor(f, now);
        else { 
          ctx.fillStyle = 'rgba(34,197,94,0.8)'; 
          ctx.font = 'bold 14px sans-serif'; 
          ctx.fillText('✓', f.x * TILE - 4, f.y * TILE + 16); 
        }
      }

      // hint beacon (light pillar + rings) - enhanced
      const b = beaconRef.current;
      if (b && now < b.until) {
        const age = (b.until - now) / 1000;
        // Light pillar
        const pillarAlpha = 0.16 + 0.08 * Math.sin(now / 150);
        ctx.fillStyle = `rgba(250,204,21,${pillarAlpha})`;
        ctx.fillRect(b.x * TILE - 14, b.y * TILE - 120, 28, 150);
        
        // Expanding rings
        ctx.strokeStyle = 'rgba(250,204,21,0.7)';
        ctx.lineWidth = 3;
        const rr = (1 - (age % 1)) * 46 + 8;
        ctx.beginPath(); 
        ctx.arc(b.x * TILE, b.y * TILE + 8, rr, 0, Math.PI * 2); 
        ctx.stroke();
        
        // Second ring
        ctx.strokeStyle = 'rgba(250,204,21,0.4)';
        ctx.lineWidth = 2;
        const rr2 = (1 - ((age + 0.5) % 1)) * 46 + 8;
        ctx.beginPath(); 
        ctx.arc(b.x * TILE, b.y * TILE + 8, rr2, 0, Math.PI * 2); 
        ctx.stroke();
        
        // Top glow
        const glowSize = 20 + Math.sin(now / 100) * 5;
        const glowGrad = ctx.createRadialGradient(b.x * TILE, b.y * TILE - 110, 0, b.x * TILE, b.y * TILE - 110, glowSize);
        glowGrad.addColorStop(0, 'rgba(250,204,21,0.8)');
        glowGrad.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(b.x * TILE, b.y * TILE - 110, glowSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- player (blocky farmer) with enhanced animation ---
      const px = p.x * TILE, py = p.y * TILE;
      // Short, grounded steps: restrained torso bounce and small opposing arm swing.
      // The slower cadence reads as a steady walk through the paddy, not a run cycle.
      const bob = p.walkPhase > 0 ? Math.abs(Math.sin(p.walkPhase)) * 1.5 : 0;
      const legLift = p.walkPhase > 0 ? Math.sin(p.walkPhase) * 2.2 : 0;
      const armSwing = p.walkPhase > 0 ? Math.sin(p.walkPhase + Math.PI) * 1.8 : 0;
      
      // Shadow
      ctx.fillStyle = 'rgba(10,20,10,0.3)';
      ctx.beginPath(); 
      ctx.ellipse(px, py + 4, 16, 6, 0, 0, Math.PI * 2); 
      ctx.fill();
      
      // Legs
      ctx.fillStyle = '#5b4636';
      ctx.fillRect(px - 10, py - 14 - Math.max(0, legLift), 8, 14 - Math.max(0, legLift));
      ctx.fillRect(px + 2, py - 14 - Math.max(0, -legLift), 8, 14 - Math.max(0, -legLift));
      
      // Body
      ctx.fillStyle = '#2e7d32'; 
      ctx.fillRect(px - 13, py - 30 - bob, 26, 18);
      
      // Shirt stripe
      ctx.fillStyle = '#e2b13c'; 
      ctx.fillRect(px - 13, py - 24 - bob, 26, 4);
      
      // Arms
      ctx.fillStyle = '#d9a066'; 
      ctx.fillRect(px - 14 - armSwing, py - 28 - bob, 10, 16);
      ctx.fillRect(px + 4 + armSwing, py - 28 - bob, 10, 16);
      
      // Head
      ctx.fillStyle = '#0b1f0b';
      ctx.fillRect(px - 6 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      ctx.fillRect(px + 3 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      
      // Hat
      ctx.fillStyle = '#e7c14f'; 
      ctx.fillRect(px - 14, py - 48 - bob, 28, 7);
      ctx.fillRect(px - 8, py - 54 - bob, 16, 7);
      // Hat brim
      ctx.fillStyle = '#d4a83a';
      ctx.fillRect(px - 16, py - 48 - bob, 32, 3);

      // floating collect texts
      floatsRef.current = floatsRef.current.filter((f) => now - f.t0 < 1100);
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      for (const f of floatsRef.current) {
        const a = 1 - (now - f.t0) / 1100;
        const rise = (now - f.t0) / 60;
        ctx.fillStyle = `rgba(250,204,21,${a})`;
        ctx.fillText(f.text, f.x * TILE, f.y * TILE - 14 - rise);
      }
      ctx.textAlign = 'left';

      // inspect prompt (nearest inspectable within reach)
      let prompt: { x: number; y: number } | null = null;
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        if (dist2(p.x, p.y, s.x + 0.5, s.y + 0.5) < 1.45) { prompt = { x: s.x + 0.5, y: s.y }; break; }
      }
      if (!prompt) {
        for (const f of FLAVOR_SPOTS) {
          if (flavorFoundRef.current.has(f.id)) continue;
          if (dist2(p.x, p.y, f.x, f.y) < 1.45) { prompt = { x: f.x, y: f.y - 0.3 }; break; }
        }
      }
      if (prompt && !popup) {
        const label = propsRef.current.touchMode ? 'পরীক্ষা করুন ↓' : 'পরীক্ষা করুন — E';
        ctx.font = 'bold 13px sans-serif';
        const tw = ctx.measureText(label).width + 18;
        const bx = Math.min(Math.max(prompt.x * TILE - tw / 2, 4), mapPxW - tw - 4);
        const by = prompt.y * TILE - 40 + Math.sin(now / 200) * 3;
        // Prompt background
        ctx.fillStyle = 'rgba(8,30,18,0.92)';
        ctx.beginPath(); 
        ctx.roundRect(bx, by, tw, 26, 8); 
        ctx.fill();
        ctx.strokeStyle = 'rgba(250,204,21,0.9)'; 
        ctx.lineWidth = 2; 
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillText(label, bx + 9, by + 18);
      }
      ctx.restore();

      // --- minimap (top-right) ---
      const mw = Math.min(150, w / 3), ms = mw / MAP_W, mh = MAP_H * ms;
      const mx = w - mw - 12, my = 12;
      ctx.fillStyle = 'rgba(6,20,12,0.85)';
      ctx.beginPath(); 
      ctx.roundRect(mx - 6, my - 6, mw + 12, mh + 12, 10); 
      ctx.fill();
      ctx.strokeStyle = 'rgba(250,204,21,0.4)'; 
      ctx.stroke();
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const t = mapRef.current[y][x];
          ctx.fillStyle = t === WATER ? '#2e6fa8' : t === PLANT ? '#2f7d32' : t === TREE ? '#1f5c25' : t === BUND ? '#8a5a34' : '#6b4a2a';
          ctx.fillRect(mx + x * ms, my + y * ms, ms + 0.5, ms + 0.5);
        }
      }
      for (const id of foundRef.current) {
        const s = SICK_SPOTS[id];
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(mx + s.x * ms - 1, my + s.y * ms - 1, ms + 2, ms + 2);
      }
      // Unfound sick spots as faint red dots
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        ctx.fillStyle = 'rgba(220,50,50,0.4)';
        ctx.beginPath();
        ctx.arc(mx + s.x * ms + ms/2, my + s.y * ms + ms/2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); 
      ctx.arc(mx + p.x * ms, my + p.y * ms, 3.2, 0, Math.PI * 2); 
      ctx.fill();
      ctx.strokeStyle = '#facc15'; 
      ctx.lineWidth = 1.5; 
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        keysRef.current.clear();
      } else {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      delete (window as unknown as Record<string, unknown>).__fieldWorldTest;
      if (flavorTimerRef.current) window.clearTimeout(flavorTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // joystick pointer handlers
  const joyBaseRef = useRef<HTMLDivElement>(null);
  const joyPointer = useRef<number | null>(null);
  const onJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    joyPointer.current = e.pointerId;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    onJoyMove(e);
  };
  const onJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointer.current !== e.pointerId || !joyBaseRef.current) return;
    const r = joyBaseRef.current.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2);
    let dy = (e.clientY - cy) / (r.height / 2);
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    joyRef.current = { x: dx, y: dy };
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx * 26}px, ${dy * 26}px)`;
  };
  const onJoyUp = () => {
    joyPointer.current = null;
    joyRef.current = { x: 0, y: 0 };
    if (knobRef.current) knobRef.current.style.transform = 'translate(0,0)';
  };

  const allDone = items.length >= hotspots.length;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-emerald-950">
      <div ref={containerRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

      {/* HUD: progress chip */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-xl border-2 border-white/25 bg-emerald-950/80 px-3 py-2 text-xs font-black text-white shadow-lg">
        🎯 লক্ষণ: {items.length}/{hotspots.length} <span className="mx-1 text-white/40">•</span> {difficulty === 'easy' ? 'সহজ' : difficulty === 'medium' ? 'মাঝারি' : 'কঠিন'}
      </div>

      {/* HUD: desktop controls hint */}
      {!touchMode && (
        <div className="pointer-events-none absolute left-3 top-12 flex items-center gap-2 rounded-xl bg-emerald-950/70 px-3 py-1.5 text-[11px] font-bold text-yellow-200">
          <MousePointerClick className="h-3.5 w-3.5" /> WASD / তীর কী: হাঁটা • E: পরীক্ষা
        </div>
      )}

      {/* HUD: all-collected banner */}
      <AnimatePresence>
        {allDone && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-xl border-2 border-yellow-400 bg-emerald-950/90 px-4 py-2 text-sm font-black text-yellow-300 shadow-lg">
            ✓ সব নমুনা সংগ্রহ হয়েছে! নিচের “পরবর্তী ধাপ” বোতামে চাপুন
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD: hotbar with symptom names */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-xl border-2 border-white/25 bg-emerald-950/85 p-1.5 shadow-xl">
        {hotspots.map((id, i) => {
          const got = items.includes(id);
          const symptomTitle = SYMPTOM_INFO[id]?.title || `লক্ষণ ${i + 1}`;
          return (
            <div key={id} title={got ? symptomTitle : `লক্ষণ ${i + 1}: ${symptomTitle}`}
              className={`relative flex h-9 w-9 items-center justify-center rounded-md border-2 group ${got ? 'border-yellow-300 bg-emerald-400 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]' : 'border-t-white/25 border-l-white/25 border-b-black/40 border-r-black/40 bg-black/40'}`}>
              {got ? <Sprout className="h-5 w-5 text-green-950" /> : <span className="text-[10px] font-black text-white/40">{i + 1}</span>}
              {!got && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-green-900 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {symptomTitle}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* flavour toast */}
      <AnimatePresence>
        {flavorToast && !popup && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-16 left-1/2 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border-2 border-emerald-400/60 bg-emerald-950/95 p-3 shadow-xl">
            <p className="text-sm font-black text-yellow-300">🐸 {flavorToast.title}</p>
            <p className="mt-0.5 text-xs leading-5 text-white/80">{flavorToast.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* symptom popup (Minecraft-ish blocky card) */}
      <AnimatePresence>
        {popup && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
            <div className="w-[min(94%,26rem)] rounded-xl border-4 border-yellow-400 bg-emerald-950 p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="rounded-md border-2 border-yellow-300 bg-emerald-400 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]">
                    <Search className="h-5 w-5 text-green-950" />
                  </div>
                  <h4 className="text-lg font-black leading-tight text-yellow-300">{popup.title}</h4>
                </div>
                <button onClick={() => setPopup(null)} aria-label="বন্ধ করুন"
                  className="rounded-lg border-2 border-white/25 bg-black/40 p-1.5 text-white/80 transition hover:bg-black/60">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/85">{popup.text}</p>
              <button onClick={() => setPopup(null)}
                className="mt-4 w-full rounded-lg border-2 border-t-white/30 border-l-white/30 border-b-black/50 border-r-black/50 bg-emerald-500 px-4 py-2.5 text-sm font-black text-green-950 transition hover:bg-emerald-400">
                সংগ্রহ করা হয়েছে ✓
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>

      {/* Touch controls live in a dedicated dock below the field, never over the crop view. */}
      {touchMode && (
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/15 bg-emerald-950 px-3 py-2.5">
          <div ref={joyBaseRef}
            onPointerDown={onJoyDown} onPointerMove={onJoyMove} onPointerUp={onJoyUp} onPointerCancel={onJoyUp}
            role="application"
            aria-label="গেম কন্ট্রোলার - দিক পরিবর্তনের জন্য টেনুন"
            tabIndex={0}
            className="relative h-[4.5rem] w-[4.5rem] shrink-0 touch-none rounded-full border-2 border-white/25 bg-emerald-900/90 focus:outline-none focus:ring-2 focus:ring-yellow-400">
            <div ref={knobRef} className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-emerald-400/90" aria-hidden="true" />
          </div>
          <p className="min-w-0 flex-1 text-center text-[10px] font-semibold leading-4 text-emerald-100/75">
            টানুন: মাঠে হাঁটুন<br />কাছে গিয়ে পরীক্ষা করুন
          </p>
          <button onClick={interact}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); interact(); }}}
            role="button"
            aria-label="নমুনা সংগ্রহ করুন - পরীক্ষা বোতাম"
            tabIndex={0}
            className="flex h-14 w-14 shrink-0 touch-none flex-col items-center justify-center gap-0.5 rounded-full border-2 border-t-white/30 border-l-white/30 border-b-black/50 border-r-black/50 bg-yellow-400 text-green-950 shadow-lg transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-emerald-950">
            <Search className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-black leading-none">পরীক্ষা</span>
          </button>
        </div>
      )}
    </div>
  );
const BASE_SICK_SPOTS: Record<number, { x: number; y: number }> = {
  2: { x: 2, y: 4 }, 7: { x: 4, y: 18 }, 12: { x: 9, y: 8 }, 18: { x: 11, y: 22 }, 24: { x: 13, y: 14 },
};
const BASE_FLAVOR_SPOTS: { id: string; x: number; y: number; title: string; text: string }[] = [
  { id: 'frog', x: 6, y: 21, title: 'ধানক্ষেতের ব্যাঙ', text: 'ধানক্ষেতের কিছু ব্যাঙ পোকামাকড় ও অন্যান্য ছোট প্রাণী খায়; খাদ্যতালিকা প্রজাতি ও পরিবেশভেদে বদলায়। নির্দিষ্ট সংখ্যক পোকা খাওয়ার দাবি এখানে করা হচ্ছে না। অপ্রয়োজনীয় কীটনাশক ব্যবহার কমিয়ে উপকারী প্রাণী সংরক্ষণ করুন।' },
  { id: 'weed', x: 10, y: 5, title: 'শামা/বার্নইয়ার্ডগ্রাস (Echinochloa crus-galli)', text: 'এটি ধানক্ষেতের একটি আগাছা; ধানের সঙ্গে আলো, পানি ও পুষ্টির জন্য প্রতিযোগিতা করতে পারে। এখানে BLB-এর বিকল্প পোষক হিসেবে দাবি করা হচ্ছে না। ফসলের পর্যায় ও স্থানীয় পরামর্শ অনুযায়ী আগাছা দমন করুন।' },
  { id: 'snail', x: 12, y: 9, title: 'গোলাপি ডিমের গোছা (Pomacea spp. হতে পারে)', text: 'গোলাপি ডিমের গোছা Pomacea গণের apple snail-এর হতে পারে; শুধু ডিম দেখে নির্দিষ্ট প্রজাতি নিশ্চিত করবেন না। এদের কিছু প্রজাতি কচি ধানের চারা ক্ষতিগ্রস্ত করে। স্থানীয় কৃষি/মৎস্য দপ্তরের নির্দেশনা মেনে নিরাপদভাবে শনাক্ত ও ব্যবস্থাপনা করুন; ডিম খালি হাতে ধরবেন না।' },
  { id: 'fish', x: 7.6, y: 12.5, title: 'ধানক্ষেতের খালে মাছ', text: 'ধানক্ষেতের জলজ পরিবেশে মাছ থাকতে পারে এবং কিছু মাছ জলজ অমেরুদণ্ডী প্রাণী খায়। মাছ দেখা গেলেই পানির গুণমান ভালো—এমন সিদ্ধান্ত নেওয়া যায় না। ধান-মাছ চাষে পানি ব্যবস্থাপনা স্থানীয় কারিগরি পরামর্শ অনুযায়ী করুন।' },
  { id: 'dragonfly', x: 3, y: 16, title: 'ফড়িং (Odonata)', text: 'ফড়িংয়ের জলজ নিম্ফ মশার লার্ভাসহ ছোট জলজ প্রাণী শিকার করে; পূর্ণাঙ্গ ফড়িং উড়ন্ত ছোট পোকা ধরে। শিকার ও খাদ্যতালিকা প্রজাতি ও পরিবেশভেদে বদলায়—নির্দিষ্ট দৈনিক শিকারের সংখ্যা এখানে দাবি করা হচ্ছে না। উপকারী শিকারি প্রাণী সংরক্ষণ করুন।' },
  { id: 'bird', x: 1, y: 8, title: 'ধানক্ষেতের পাখি', text: 'কিছু পাখি পোকামাকড়সহ নানা খাদ্য গ্রহণ করে; খাদ্যাভ্যাস প্রজাতিভেদে আলাদা। শুধু পাখি দেখা দিয়ে বালাই নিয়ন্ত্রণের মাত্রা বোঝা যায় না। অপ্রয়োজনীয় কীটনাশক এড়িয়ে পাখি ও অন্যান্য উপকারী প্রাণীর আবাস রক্ষা করুন।' },
  { id: 'spider', x: 5, y: 3, title: 'মাকড়সা (প্রাকৃতিক শিকারি)', text: 'ধানক্ষেতে থাকা কিছু মাকড়সা জাল বা সক্রিয় শিকারের মাধ্যমে ছোট পোকা ধরে। কোন পোকা কতটা খায় তা প্রজাতি, আকার ও পরিবেশভেদে বদলায়; নির্দিষ্ট মাসিক সংখ্যার দাবি এখানে করা হচ্ছে না। অপ্রয়োজনীয় কীটনাশক উপকারী মাকড়সার ক্ষতি করতে পারে।' }
];

const tileHash = (x: number, y: number): number => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const dist2 = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

interface FieldWorldProps {
  difficulty: FieldDifficulty;
  hotspots: number[];
  soundEnabled: boolean;
  hintsUsed: number;
  onSymptomFound: (id: number) => void;
  onFieldDiscovery: (title: string, text: string) => void;
}

interface PopupInfo { title: string; text: string }

export function FieldWorld({ difficulty, hotspots, soundEnabled, hintsUsed, onSymptomFound, onFieldDiscovery }: FieldWorldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [touchMode] = useState(() => typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window));
  const MAP_W = touchMode ? 16 : 26;
  const MAP_H = touchMode ? 26 : 16;
  const SICK_SPOTS = Object.fromEntries(Object.entries(BASE_SICK_SPOTS).map(([id, point]) => [Number(id), orientPoint(point, touchMode)])) as Record<number, { x: number; y: number }>;
  const FLAVOR_SPOTS = BASE_FLAVOR_SPOTS.map((spot) => ({ ...spot, ...orientPoint(spot, touchMode) }));
  const CLOUDS = Array.from({ length: 5 }, (_, i) => ({ x: (i * 7.3 + 2) % (MAP_W + 6), y: 1.2 + (i % 3) * 1.6, w: 3 + (i % 3) * 1.4, speed: 0.5 + (i % 4) * 0.22 }));
  const [items, setItems] = useState<number[]>([]);
  const [popup, setPopup] = useState<PopupInfo | null>(null);
  const [flavorToast, setFlavorToast] = useState<PopupInfo | null>(null);

  // mutable world state (kept out of React state for the 60fps loop)
  const playerRef = useRef({ x: touchMode ? 5.5 : 12.5, y: touchMode ? 12.5 : 5.5, dir: 1, walkPhase: 0, velocityX: 0, velocityY: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const joyRef = useRef({ x: 0, y: 0 });
  const viewRef = useRef({ w: 800, h: 450, dpr: 1 });
  const camRef = useRef({ x: 0, y: 0 });
  const mapRef = useRef<number[][]>(buildMap(touchMode));
  const foundRef = useRef<Set<number>>(new Set());
  const flavorFoundRef = useRef<Set<string>>(new Set());
  const beaconRef = useRef<{ x: number; y: number; until: number } | null>(null);
  const floatsRef = useRef<{ x: number; y: number; t0: number; text: string }[]>([]);
  const lastWalkRef = useRef(0);
  const propsRef = useRef({ hotspots, soundEnabled, touchMode, onSymptomFound, onFieldDiscovery });
  propsRef.current = { hotspots, soundEnabled, touchMode, onSymptomFound, onFieldDiscovery };
  const flavorTimerRef = useRef<number | null>(null);

  // hint → beacon over the nearest unfound sample (light pillar, 6s)
  const hintsUsedRef = useRef(hintsUsed);
  useEffect(() => {
    if (hintsUsed > hintsUsedRef.current) {
      const p = playerRef.current;
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        const d = dist2(p.x, p.y, s.x + 0.5, s.y + 0.5);
        if (d < bestD) { bestD = d; best = { x: s.x + 0.5, y: s.y + 0.5 }; }
      }
      if (best) beaconRef.current = { x: best.x, y: best.y, until: performance.now() + 6000 };
    }
    hintsUsedRef.current = hintsUsed;
  }, [hintsUsed]);

  const interact = () => {
    if (popup) return;
    const p = playerRef.current;
    let bestKind: 'sick' | 'flavor' | null = null;
    let bestId: number | string = '';
    let bestD = Infinity;
    for (const id of propsRef.current.hotspots) {
      if (foundRef.current.has(id)) continue;
      const s = SICK_SPOTS[id];
      const d = dist2(p.x, p.y, s.x + 0.5, s.y + 0.5);
      if (d < 1.45 && d < bestD) { bestD = d; bestKind = 'sick'; bestId = id; }
    }
    for (const f of FLAVOR_SPOTS) {
      if (flavorFoundRef.current.has(f.id)) continue;
      const d = dist2(p.x, p.y, f.x, f.y);
      if (d < 1.45 && d < bestD) { bestD = d; bestKind = 'flavor'; bestId = f.id; }
    }
    if (!bestKind) return;
    if (bestKind === 'sick') {
      const id = bestId as number;
      foundRef.current.add(id);
      const spot = SICK_SPOTS[id];
      floatsRef.current.push({ x: spot.x + 0.5, y: spot.y, t0: performance.now(), text: '✓ নমুনা সংগ্রহ' });
      setItems((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setPopup(SYMPTOM_INFO[id]);
      playSound('success', propsRef.current.soundEnabled);
      propsRef.current.onSymptomFound(id);
      propsRef.current.onFieldDiscovery(SYMPTOM_INFO[id].title, SYMPTOM_INFO[id].text);
    } else {
      const f = FLAVOR_SPOTS.find((s) => s.id === bestId)!;
      flavorFoundRef.current.add(f.id);
      floatsRef.current.push({ x: f.x, y: f.y - 0.6, t0: performance.now(), text: '👀 পরীক্ষা' });
      setFlavorToast({ title: f.title, text: f.text });
      playSound('click', propsRef.current.soundEnabled);
      propsRef.current.onFieldDiscovery(f.title, f.text);
      if (flavorTimerRef.current) window.clearTimeout(flavorTimerRef.current);
      flavorTimerRef.current = window.setTimeout(() => setFlavorToast(null), 5000);
    }
  };

  // --- input, sizing and the render loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
    if (!ctx) return;

    const solidAt = (tx: number, ty: number): boolean => {
      if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
      return isSolid(mapRef.current[ty][tx]);
    };
    const blocked = (x: number, y: number): boolean => {
      const r = 0.3;
      return solidAt(Math.floor(x - r), Math.floor(y - r)) || solidAt(Math.floor(x + r), Math.floor(y - r))
        || solidAt(Math.floor(x - r), Math.floor(y + r)) || solidAt(Math.floor(x + r), Math.floor(y + r));
    };

    const resize = () => {
      // Lower backing-store resolution on touch devices to reduce fill-rate and memory cost.
      const dpr = Math.min(window.devicePixelRatio || 1, touchMode ? 1.5 : 2);
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      viewRef.current = { w, h, dpr };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onKeyDown = (e: KeyboardEvent) => {
      const c = e.code;
      if (c.startsWith('Arrow') || c === 'Space') e.preventDefault();
      if (c === 'KeyE' || c === 'Space' || c === 'Enter') { interact(); return; }
      keysRef.current.add(c);
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    const onBlur = () => keysRef.current.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    // tiny test hook (teleport + position) used by the Playwright smoke test
    (window as unknown as Record<string, unknown>).__fieldWorldTest = {
      tp: (tx: number, ty: number) => { playerRef.current.x = tx; playerRef.current.y = ty; },
      pos: () => ({ x: playerRef.current.x, y: playerRef.current.y }),
    };

    let raf = 0;
    let last = performance.now();

    const drawTile = (x: number, y: number, t: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const h = tileHash(x, y);
      if (t === WATER) {
        const waveOffset = Math.sin(now / 400 + x * 1.7 + y) * 4;
        const waveOffset2 = Math.cos(now / 500 + x * 2.1 - y) * 2;
        
        // Deep water base
        ctx.fillStyle = '#1e4d8a';
        ctx.fillRect(px, py, TILE, TILE);
        
        // Animated water surface
        ctx.fillStyle = 'rgba(80, 160, 220, 0.4)';
        ctx.fillRect(px + 8 + waveOffset, py + 14, 14, 3);
        ctx.fillRect(px + 30 - waveOffset, py + 34, 16, 3);
        
        // Secondary wave
        ctx.fillStyle = 'rgba(100, 180, 240, 0.3)';
        ctx.fillRect(px + 12 + waveOffset2, py + 8, 10, 2);
        ctx.fillRect(px + 28 - waveOffset2, py + 42, 12, 2);
        
        // Water edge highlight
        ctx.strokeStyle = 'rgba(140, 200, 240, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py + 2 + Math.sin(now/300 + x)*1.5);
        ctx.lineTo(px + TILE, py + 2 + Math.sin(now/300 + x + 1)*1.5);
        ctx.stroke();
        return;
      }
      const base = t === BUND ? '#b5834a' : '#a5713f';
      ctx.fillStyle = base;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = t === BUND ? '#c89a5f' : '#96622f';
      for (let i = 0; i < 3; i++) {
        const hx = tileHash(x * 3 + i, y * 7 + i);
        const hy = tileHash(x * 5 + i, y * 11 + i);
        ctx.fillRect(px + 4 + hx * (TILE - 12), py + 4 + hy * (TILE - 12), 5, 3);
      }
      if (t === BUND) { ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(px, py, TILE, 4); }
      void h;
    };

    const drawPlant = (x: number, y: number, sickNear: boolean, sickId: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const c1 = sickNear ? '#c9a83a' : '#57b657';
      const c2 = sickNear ? '#a98b2c' : '#3f9a3f';
      const c3 = sickNear ? '#8a7020' : '#2f7d32';
      
      // Subtle sway animation for plants
      const swayOffset = Math.sin(now / 800 + x * 1.3 + y * 0.7) * 1.5;
      
      ctx.fillStyle = c3; 
      ctx.fillRect(px + 6 + swayOffset, py + 30, 44, 20);
      ctx.fillStyle = c2; 
      ctx.fillRect(px + 12 + swayOffset, py + 18, 32, 14);
      ctx.fillStyle = c1; 
      ctx.fillRect(px + 17 + swayOffset, py + 6, 22, 14);
      ctx.fillStyle = '#2f7d32'; 
      ctx.fillRect(px + 26 + swayOffset, py + 20, 5, 30);
      
      if (sickNear) {
        // Pulsing symptom indicators
        const pulse = 0.5 + 0.5 * Math.sin(now / 300 + sickId * 10);
        ctx.fillStyle = `rgba(122, 69, 28, ${pulse})`;
        ctx.fillRect(px + 20 + swayOffset, py + 10, 4, 3);
        ctx.fillRect(px + 30 + swayOffset, py + 24, 5, 3);
        ctx.fillRect(px + 14 + swayOffset, py + 34, 4, 3);
      }
    };

    const drawTree = (x: number, y: number, now: number) => {
      const px = x * TILE, py = y * TILE;
      const sway = Math.sin(now / 1200 + x * 2 + y) * 2;
      ctx.fillStyle = '#6b4226'; 
      ctx.fillRect(px + 24 + sway, py + 30, 10, 22);
      ctx.fillStyle = '#2e7d32'; 
      ctx.fillRect(px + 8 + sway, py + 6, 42, 30);
      ctx.fillStyle = '#3f9a3f'; 
      ctx.fillRect(px + 14 + sway, py + 0, 30, 12);
    };

    const drawFlavor = (f: typeof FLAVOR_SPOTS[number], now: number) => {
      const px = f.x * TILE, py = f.y * TILE;
      ctx.save();
      if (f.id === 'frog') {
        const hop = Math.abs(Math.sin(now / 600)) * 3;
        ctx.fillStyle = '#4caf50';
        ctx.beginPath(); 
        ctx.ellipse(px + 14, py + 40 - hop, 12, 8, 0, 0, Math.PI * 2); 
        ctx.fill();
        ctx.fillStyle = '#0b3d0b';
        ctx.fillRect(px + 8, py + 34 - hop, 3, 3); 
        ctx.fillRect(px + 16, py + 34 - hop, 3, 3);
      } else if (f.id === 'weed') {
        ctx.strokeStyle = '#5aa64a'; 
        ctx.lineWidth = 3;
        for (const [dx, dy] of [[-6, 0], [0, -4], [6, 0]] as const) {
          const sway = Math.sin(now / 700 + dx) * 1.5;
          ctx.beginPath(); 
          ctx.moveTo(px + 16 + dx + sway, py + 44); 
          ctx.quadraticCurveTo(px + 16 + dx + sway, py + 30, px + 16 + dx + dy * 0.2 + sway, py + 24); 
          ctx.stroke();
        }
      } else if (f.id === 'snail') {
        ctx.fillStyle = '#f2c9cf';
        for (const [dx, dy] of [[0, 0], [7, 2], [3, 6], [9, 7], [1, -5]] as const) {
          const bob = Math.sin(now / 1000 + dx * 0.5) * 1;
          ctx.beginPath(); 
          ctx.arc(px + 12 + dx, py + 38 + dy + bob, 3, 0, Math.PI * 2); 
          ctx.fill();
        }
      } else if (f.id === 'fish') {
        const swimX = Math.sin(now / 500) * 4;
        const swimY = Math.cos(now / 700) * 2;
        ctx.strokeStyle = 'rgba(220,240,255,0.8)'; 
        ctx.lineWidth = 2;
        const r = 6 + Math.sin(now / 300) * 3;
        ctx.beginPath(); 
        ctx.arc(px + swimX, py + swimY, r, 0, Math.PI * 2); 
        ctx.stroke();
        ctx.beginPath(); 
        ctx.arc(px + swimX, py + swimY, r + 8, 0, Math.PI * 2); 
        ctx.stroke();
        ctx.fillStyle = '#264d33';
        ctx.beginPath(); 
        ctx.ellipse(px + swimX, py + swimY, 8, 4, 0, 0, Math.PI * 2); 
        ctx.fill();
      } else if (f.id === 'dragonfly') {
        const wingFlap = Math.sin(now / 100) * 0.5;
        const flyX = Math.sin(now / 800) * 6;
        const flyY = Math.cos(now / 1000) * 3;
        // Body
        ctx.fillStyle = '#2d5a8a';
        ctx.beginPath();
        ctx.ellipse(px + 14 + flyX, py + 30 + flyY, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.fillStyle = 'rgba(200, 240, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(px + 10 + flyX, py + 26 + flyY, 8, 12 * (1 + wingFlap), -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px + 18 + flyX, py + 26 + flyY, 8, 12 * (1 + wingFlap), 0.5, 0, Math.PI * 2);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(px + 11 + flyX, py + 29 + flyY, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + 17 + flyX, py + 29 + flyY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.id === 'bird') {
        const wing = Math.abs(Math.sin(now / 200)) * 0.8;
        const birdX = Math.sin(now / 1500) * 10;
        ctx.fillStyle = '#3d3d3d';
        // Body
        ctx.beginPath();
        ctx.ellipse(px + 14 + birdX, py + 22, 7, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.beginPath();
        ctx.moveTo(px + 14 + birdX, py + 22);
        ctx.quadraticCurveTo(px + 4 + birdX, py + 15 - wing * 8, px + 14 + birdX, py + 22);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + 14 + birdX, py + 22);
        ctx.quadraticCurveTo(px + 24 + birdX, py + 15 - wing * 8, px + 14 + birdX, py + 22);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(px + 19 + birdX, py + 21, 3, 0, Math.PI * 2);
        ctx.fill();
        // Beak
        ctx.fillStyle = '#e6b800';
        ctx.beginPath();
        ctx.moveTo(px + 22 + birdX, py + 21);
        ctx.lineTo(px + 25 + birdX, py + 22);
        ctx.lineTo(px + 22 + birdX, py + 23);
        ctx.fill();
      } else if (f.id === 'spider') {
        const pulse = Math.sin(now / 500) * 0.5;
        ctx.strokeStyle = '#8a8a8a';
        ctx.lineWidth = 1.5;
        // Web
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(px + 14, py + 35);
          ctx.lineTo(px + 14 + Math.cos(angle) * 20, py + 35 + Math.sin(angle) * 12);
          ctx.stroke();
        }
        for (let r = 5; r <= 18; r += 5) {
          ctx.beginPath();
          ctx.ellipse(px + 14, py + 35, r, r * 0.6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Spider
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.ellipse(px + 14, py + 35, 4 + pulse, 3 + pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        // Legs
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(px + 14, py + 35);
          ctx.lineTo(px + 14 + Math.cos(angle) * 8, py + 35 + Math.sin(angle) * 5);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const frameInterval = touchMode ? 1000 / 30 : 1000 / 60;
    const draw = (now: number) => {
      // Keep the simulation responsive while avoiding unnecessary mobile redraws.
      if (now - last < frameInterval) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h, dpr } = viewRef.current;

      // --- update player with smooth acceleration ---
      const k = keysRef.current;
      let vx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      let vy = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
      vx += joyRef.current.x; 
      vy += joyRef.current.y;
      const len = Math.hypot(vx, vy);
      const p = playerRef.current;
      
      // A field scout should move at a farmer's walking pace, not a game-runner pace.
      // Lower top speed and gentler acceleration keep movement deliberate on both
      // keyboard and touch joystick controls.
      const ACCEL = 8;
      const DECEL = 6;
      const MAX_SPEED = 2.4;
      
      if (len > 0.15) {
        const targetVx = (vx / len) * MAX_SPEED;
        const targetVy = (vy / len) * MAX_SPEED;
        p.velocityX += (targetVx - p.velocityX) * ACCEL * dt;
        p.velocityY += (targetVy - p.velocityY) * ACCEL * dt;
        if (vx !== 0) p.dir = vx > 0 ? 1 : -1;
        p.walkPhase += dt * 6.2;
        const snd = propsRef.current.soundEnabled;
        if (snd && now - lastWalkRef.current > 520) { lastWalkRef.current = now; playSound('walk', true); }
      } else {
        p.velocityX *= Math.max(0, 1 - DECEL * dt);
        p.velocityY *= Math.max(0, 1 - DECEL * dt);
        p.walkPhase = 0;
      }
      
      const nx = p.x + p.velocityX * dt;
      const ny = p.y + p.velocityY * dt;
      if (!blocked(nx, p.y)) p.x = nx;
      if (!blocked(p.x, ny)) p.y = ny;
      
      p.x = Math.max(0.4, Math.min(MAP_W - 0.4, p.x));
      p.y = Math.max(0.4, Math.min(MAP_H - 0.4, p.y));

      // --- camera with slight lag for cinematic feel ---
      const mapPxW = MAP_W * TILE, mapPxH = MAP_H * TILE;
      const targetCamX = mapPxW <= w ? (mapPxW - w) / 2 : Math.max(0, Math.min(p.x * TILE - w / 2, mapPxW - w));
      const targetCamY = mapPxH <= h ? (mapPxH - h) / 2 : Math.max(0, Math.min(p.y * TILE - h / 2, mapPxH - h));
      camRef.current.x += (targetCamX - camRef.current.x) * Math.min(1, dt * 8);
      camRef.current.y += (targetCamY - camRef.current.y) * Math.min(1, dt * 8);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(-camRef.current.x, -camRef.current.y);

      // visible tile range
      const x0 = Math.max(0, Math.floor(camRef.current.x / TILE) - 1), x1 = Math.min(MAP_W - 1, Math.ceil((camRef.current.x + w) / TILE) + 1);
      const y0 = Math.max(0, Math.floor(camRef.current.y / TILE) - 1), y1 = Math.min(MAP_H - 1, Math.ceil((camRef.current.y + h) / TILE) + 1);

      // ground
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) drawTile(x, y, mapRef.current[y][x], now);
      }

      // cloud shadows (under everything else)
      for (const c of CLOUDS) {
        const cx = (c.x + c.speed * now / 10000) % (MAP_W + 6) * TILE;
        const cy = c.y * TILE;
        ctx.fillStyle = 'rgba(10,25,15,0.12)';
        ctx.fillRect(cx + 26, cy + 66, c.w * TILE * 0.9, TILE * 0.8);
      }

      // sick tint reveal (close range) + plants + flags
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (mapRef.current[y][x] !== PLANT) continue;
          let sickId = -1;
          for (const id of propsRef.current.hotspots) {
            const s = SICK_SPOTS[id];
            if (s.x === x && s.y === y) { sickId = id; break; }
          }
          const sickNear = sickId >= 0 && !foundRef.current.has(sickId)
            && dist2(p.x, p.y, x + 0.5, y + 0.5) < 2.9;
          drawPlant(x, y, sickNear, sickId, now);
          if (sickId >= 0 && foundRef.current.has(sickId)) {
            // collected flag with animation
            const flagWave = Math.sin(now / 400 + sickId) * 3;
            ctx.fillStyle = '#e2b13c'; 
            ctx.fillRect(x * TILE + 44, y * TILE + 10 + flagWave, 3, 30);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.moveTo(x * TILE + 47, y * TILE + 12 + flagWave);
            ctx.lineTo(x * TILE + 62, y * TILE + 18 + flagWave);
            ctx.lineTo(x * TILE + 47, y * TILE + 24 + flagWave);
            ctx.closePath(); 
            ctx.fill();
          }
        }
      }

      // trees + flavour objects
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) if (mapRef.current[y][x] === TREE) drawTree(x, y, now);
      }
      for (const f of FLAVOR_SPOTS) {
        if (!flavorFoundRef.current.has(f.id)) drawFlavor(f, now);
        else { 
          ctx.fillStyle = 'rgba(34,197,94,0.8)'; 
          ctx.font = 'bold 14px sans-serif'; 
          ctx.fillText('✓', f.x * TILE - 4, f.y * TILE + 16); 
        }
      }

      // hint beacon (light pillar + rings) - enhanced
      const b = beaconRef.current;
      if (b && now < b.until) {
        const age = (b.until - now) / 1000;
        // Light pillar
        const pillarAlpha = 0.16 + 0.08 * Math.sin(now / 150);
        ctx.fillStyle = `rgba(250,204,21,${pillarAlpha})`;
        ctx.fillRect(b.x * TILE - 14, b.y * TILE - 120, 28, 150);
        
        // Expanding rings
        ctx.strokeStyle = 'rgba(250,204,21,0.7)';
        ctx.lineWidth = 3;
        const rr = (1 - (age % 1)) * 46 + 8;
        ctx.beginPath(); 
        ctx.arc(b.x * TILE, b.y * TILE + 8, rr, 0, Math.PI * 2); 
        ctx.stroke();
        
        // Second ring
        ctx.strokeStyle = 'rgba(250,204,21,0.4)';
        ctx.lineWidth = 2;
        const rr2 = (1 - ((age + 0.5) % 1)) * 46 + 8;
        ctx.beginPath(); 
        ctx.arc(b.x * TILE, b.y * TILE + 8, rr2, 0, Math.PI * 2); 
        ctx.stroke();
        
        // Top glow
        const glowSize = 20 + Math.sin(now / 100) * 5;
        const glowGrad = ctx.createRadialGradient(b.x * TILE, b.y * TILE - 110, 0, b.x * TILE, b.y * TILE - 110, glowSize);
        glowGrad.addColorStop(0, 'rgba(250,204,21,0.8)');
        glowGrad.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(b.x * TILE, b.y * TILE - 110, glowSize, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- player (blocky farmer) with enhanced animation ---
      const px = p.x * TILE, py = p.y * TILE;
      // Short, grounded steps: restrained torso bounce and small opposing arm swing.
      // The slower cadence reads as a steady walk through the paddy, not a run cycle.
      const bob = p.walkPhase > 0 ? Math.abs(Math.sin(p.walkPhase)) * 1.5 : 0;
      const legLift = p.walkPhase > 0 ? Math.sin(p.walkPhase) * 2.2 : 0;
      const armSwing = p.walkPhase > 0 ? Math.sin(p.walkPhase + Math.PI) * 1.8 : 0;
      
      // Shadow
      ctx.fillStyle = 'rgba(10,20,10,0.3)';
      ctx.beginPath(); 
      ctx.ellipse(px, py + 4, 16, 6, 0, 0, Math.PI * 2); 
      ctx.fill();
      
      // Legs
      ctx.fillStyle = '#5b4636';
      ctx.fillRect(px - 10, py - 14 - Math.max(0, legLift), 8, 14 - Math.max(0, legLift));
      ctx.fillRect(px + 2, py - 14 - Math.max(0, -legLift), 8, 14 - Math.max(0, -legLift));
      
      // Body
      ctx.fillStyle = '#2e7d32'; 
      ctx.fillRect(px - 13, py - 30 - bob, 26, 18);
      
      // Shirt stripe
      ctx.fillStyle = '#e2b13c'; 
      ctx.fillRect(px - 13, py - 24 - bob, 26, 4);
      
      // Arms
      ctx.fillStyle = '#d9a066'; 
      ctx.fillRect(px - 14 - armSwing, py - 28 - bob, 10, 16);
      ctx.fillRect(px + 4 + armSwing, py - 28 - bob, 10, 16);
      
      // Head
      ctx.fillStyle = '#0b1f0b';
      ctx.fillRect(px - 6 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      ctx.fillRect(px + 3 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      
      // Hat
      ctx.fillStyle = '#e7c14f'; 
      ctx.fillRect(px - 14, py - 48 - bob, 28, 7);
      ctx.fillRect(px - 8, py - 54 - bob, 16, 7);
      // Hat brim
      ctx.fillStyle = '#d4a83a';
      ctx.fillRect(px - 16, py - 48 - bob, 32, 3);

      // floating collect texts
      floatsRef.current = floatsRef.current.filter((f) => now - f.t0 < 1100);
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      for (const f of floatsRef.current) {
        const a = 1 - (now - f.t0) / 1100;
        const rise = (now - f.t0) / 60;
        ctx.fillStyle = `rgba(250,204,21,${a})`;
        ctx.fillText(f.text, f.x * TILE, f.y * TILE - 14 - rise);
      }
      ctx.textAlign = 'left';

      // inspect prompt (nearest inspectable within reach)
      let prompt: { x: number; y: number } | null = null;
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        if (dist2(p.x, p.y, s.x + 0.5, s.y + 0.5) < 1.45) { prompt = { x: s.x + 0.5, y: s.y }; break; }
      }
      if (!prompt) {
        for (const f of FLAVOR_SPOTS) {
          if (flavorFoundRef.current.has(f.id)) continue;
          if (dist2(p.x, p.y, f.x, f.y) < 1.45) { prompt = { x: f.x, y: f.y - 0.3 }; break; }
        }
      }
      if (prompt && !popup) {
        const label = propsRef.current.touchMode ? 'পরীক্ষা করুন ↓' : 'পরীক্ষা করুন — E';
        ctx.font = 'bold 13px sans-serif';
        const tw = ctx.measureText(label).width + 18;
        const bx = Math.min(Math.max(prompt.x * TILE - tw / 2, 4), mapPxW - tw - 4);
        const by = prompt.y * TILE - 40 + Math.sin(now / 200) * 3;
        // Prompt background
        ctx.fillStyle = 'rgba(8,30,18,0.92)';
        ctx.beginPath(); 
        ctx.roundRect(bx, by, tw, 26, 8); 
        ctx.fill();
        ctx.strokeStyle = 'rgba(250,204,21,0.9)'; 
        ctx.lineWidth = 2; 
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillText(label, bx + 9, by + 18);
      }
      ctx.restore();

      // --- minimap (top-right) ---
      const mw = Math.min(150, w / 3), ms = mw / MAP_W, mh = MAP_H * ms;
      const mx = w - mw - 12, my = 12;
      ctx.fillStyle = 'rgba(6,20,12,0.85)';
      ctx.beginPath(); 
      ctx.roundRect(mx - 6, my - 6, mw + 12, mh + 12, 10); 
      ctx.fill();
      ctx.strokeStyle = 'rgba(250,204,21,0.4)'; 
      ctx.stroke();
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const t = mapRef.current[y][x];
          ctx.fillStyle = t === WATER ? '#2e6fa8' : t === PLANT ? '#2f7d32' : t === TREE ? '#1f5c25' : t === BUND ? '#8a5a34' : '#6b4a2a';
          ctx.fillRect(mx + x * ms, my + y * ms, ms + 0.5, ms + 0.5);
        }
      }
      for (const id of foundRef.current) {
        const s = SICK_SPOTS[id];
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(mx + s.x * ms - 1, my + s.y * ms - 1, ms + 2, ms + 2);
      }
      // Unfound sick spots as faint red dots
      for (const id of propsRef.current.hotspots) {
        if (foundRef.current.has(id)) continue;
        const s = SICK_SPOTS[id];
        ctx.fillStyle = 'rgba(220,50,50,0.4)';
        ctx.beginPath();
        ctx.arc(mx + s.x * ms + ms/2, my + s.y * ms + ms/2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); 
      ctx.arc(mx + p.x * ms, my + p.y * ms, 3.2, 0, Math.PI * 2); 
      ctx.fill();
      ctx.strokeStyle = '#facc15'; 
      ctx.lineWidth = 1.5; 
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        keysRef.current.clear();
      } else {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      delete (window as unknown as Record<string, unknown>).__fieldWorldTest;
      if (flavorTimerRef.current) window.clearTimeout(flavorTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // joystick pointer handlers
  const joyBaseRef = useRef<HTMLDivElement>(null);
  const joyPointer = useRef<number | null>(null);
  const onJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    joyPointer.current = e.pointerId;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    onJoyMove(e);
  };
  const onJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointer.current !== e.pointerId || !joyBaseRef.current) return;
    const r = joyBaseRef.current.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2);
    let dy = (e.clientY - cy) / (r.height / 2);
    const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    joyRef.current = { x: dx, y: dy };
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx * 26}px, ${dy * 26}px)`;
  };
  const onJoyUp = () => {
    joyPointer.current = null;
    joyRef.current = { x: 0, y: 0 };
    if (knobRef.current) knobRef.current.style.transform = 'translate(0,0)';
  };

  const allDone = items.length >= hotspots.length;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-emerald-950">
      <div ref={containerRef} className="relative min-h-0 flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

      {/* HUD: progress chip */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-xl border-2 border-white/25 bg-emerald-950/80 px-3 py-2 text-xs font-black text-white shadow-lg">
        🎯 লক্ষণ: {items.length}/{hotspots.length} <span className="mx-1 text-white/40">•</span> {difficulty === 'easy' ? 'সহজ' : difficulty === 'medium' ? 'মাঝারি' : 'কঠিন'}
      </div>

      {/* HUD: desktop controls hint */}
      {!touchMode && (
        <div className="pointer-events-none absolute left-3 top-12 flex items-center gap-2 rounded-xl bg-emerald-950/70 px-3 py-1.5 text-[11px] font-bold text-yellow-200">
          <MousePointerClick className="h-3.5 w-3.5" /> WASD / তীর কী: হাঁটা • E: পরীক্ষা
        </div>
      )}

      {/* HUD: all-collected banner */}
      <AnimatePresence>
        {allDone && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-xl border-2 border-yellow-400 bg-emerald-950/90 px-4 py-2 text-sm font-black text-yellow-300 shadow-lg">
            ✓ সব নমুনা সংগ্রহ হয়েছে! নিচের “পরবর্তী ধাপ” বোতামে চাপুন
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD: hotbar with symptom names */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-xl border-2 border-white/25 bg-emerald-950/85 p-1.5 shadow-xl">
        {hotspots.map((id, i) => {
          const got = items.includes(id);
          const symptomTitle = SYMPTOM_INFO[id]?.title || `লক্ষণ ${i + 1}`;
          return (
            <div key={id} title={got ? symptomTitle : `লক্ষণ ${i + 1}: ${symptomTitle}`}
              className={`relative flex h-9 w-9 items-center justify-center rounded-md border-2 group ${got ? 'border-yellow-300 bg-emerald-400 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]' : 'border-t-white/25 border-l-white/25 border-b-black/40 border-r-black/40 bg-black/40'}`}>
              {got ? <Sprout className="h-5 w-5 text-green-950" /> : <span className="text-[10px] font-black text-white/40">{i + 1}</span>}
              {!got && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-green-900 text-white text-[10px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  {symptomTitle}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* flavour toast */}
      <AnimatePresence>
        {flavorToast && !popup && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-16 left-1/2 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border-2 border-emerald-400/60 bg-emerald-950/95 p-3 shadow-xl">
            <p className="text-sm font-black text-yellow-300">🐸 {flavorToast.title}</p>
            <p className="mt-0.5 text-xs leading-5 text-white/80">{flavorToast.text}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* symptom popup (Minecraft-ish blocky card) */}
      <AnimatePresence>
        {popup && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 p-4">
            <div className="w-[min(94%,26rem)] rounded-xl border-4 border-yellow-400 bg-emerald-950 p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="rounded-md border-2 border-yellow-300 bg-emerald-400 p-1.5 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]">
                    <Search className="h-5 w-5 text-green-950" />
                  </div>
                  <h4 className="text-lg font-black leading-tight text-yellow-300">{popup.title}</h4>
                </div>
                <button onClick={() => setPopup(null)} aria-label="বন্ধ করুন"
                  className="rounded-lg border-2 border-white/25 bg-black/40 p-1.5 text-white/80 transition hover:bg-black/60">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/85">{popup.text}</p>
              <button onClick={() => setPopup(null)}
                className="mt-4 w-full rounded-lg border-2 border-t-white/30 border-l-white/30 border-b-black/50 border-r-black/50 bg-emerald-500 px-4 py-2.5 text-sm font-black text-green-950 transition hover:bg-emerald-400">
                সংগ্রহ করা হয়েছে ✓
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>

      {/* Touch controls live in a dedicated dock below the field, never over the crop view. */}
      {touchMode && (
        <div className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/15 bg-emerald-950 px-3 py-2.5">
          <div ref={joyBaseRef}
            onPointerDown={onJoyDown} onPointerMove={onJoyMove} onPointerUp={onJoyUp} onPointerCancel={onJoyUp}
            role="application"
            aria-label="গেম কন্ট্রোলার - দিক পরিবর্তনের জন্য টেনুন"
            tabIndex={0}
            className="relative h-[4.5rem] w-[4.5rem] shrink-0 touch-none rounded-full border-2 border-white/25 bg-emerald-900/90 focus:outline-none focus:ring-2 focus:ring-yellow-400">
            <div ref={knobRef} className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-emerald-400/90" aria-hidden="true" />
          </div>
          <p className="min-w-0 flex-1 text-center text-[10px] font-semibold leading-4 text-emerald-100/75">
            টানুন: মাঠে হাঁটুন<br />কাছে গিয়ে পরীক্ষা করুন
          </p>
          <button onClick={interact}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); interact(); }}}
            role="button"
            aria-label="নমুনা সংগ্রহ করুন - পরীক্ষা বোতাম"
            tabIndex={0}
            className="flex h-14 w-14 shrink-0 touch-none flex-col items-center justify-center gap-0.5 rounded-full border-2 border-t-white/30 border-l-white/30 border-b-black/50 border-r-black/50 bg-yellow-400 text-green-950 shadow-lg transition active:scale-95 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 focus:ring-offset-emerald-950">
            <Search className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-black leading-none">পরীক্ষা</span>
          </button>
        </div>
      )}
    </div>
  );
}