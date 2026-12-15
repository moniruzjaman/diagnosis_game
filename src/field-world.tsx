/**
 * src/field-world.tsx — Minecraft-style walkable rice field for the Observe
 * phase (ধানের ডাক্তার সিমুলেশন).
 *
 * A canvas tile-world (soil paths, bunds, a water canal, rice rows and blocky
 * trees) the player explores as a blocky farmer:
 *   • WASD / arrow keys on desktop, on-screen joystick + inspect button on touch
 *   • sick plants show a subtle yellowing only when you get close — walk the
 *     rows, then press E (or the পরীক্ষা button) to collect a sample
 *   • flavour objects (frog, weed, snail eggs, fish splash) teach IPM facts,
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
const TILE = 56;
const MAP_W = 26;
const MAP_H = 16;

const PATH = 0, BUND = 1, WATER = 2, PLANT = 3, TREE = 4;
const isSolid = (t: number) => t === WATER || t === PLANT || t === TREE;

function buildMap(): number[][] {
  const g: number[][] = [];
  for (let y = 0; y < MAP_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < MAP_W; x++) {
      const border = x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1;
      row.push(border ? BUND : PATH);
    }
    g.push(row);
  }
  // irrigation canal across the middle with a soil bridge
  for (let x = 1; x < MAP_W - 1; x++) g[7][x] = x === 12 || x === 13 ? PATH : WATER;
  // rice rows (even columns), walkable alleys between
  for (const y of [2, 4, 9, 11, 13]) {
    for (let x = 2; x <= 23; x += 2) g[y][x] = PLANT;
  }
  // corner trees
  for (const [x, y] of [[1, 1], [24, 1], [1, 14], [24, 14]] as const) g[y][x] = TREE;
  return g;
}

// sick plants keyed by the original hotspot ids (difficulty picks a subset)
const SICK_SPOTS: Record<number, { x: number; y: number }> = {
  2: { x: 4, y: 2 },
  7: { x: 18, y: 4 },
  12: { x: 8, y: 9 },
  18: { x: 22, y: 11 },
  24: { x: 14, y: 13 },
};

const SYMPTOM_INFO: Record<number, { title: string; text: string }> = {
  2: { title: 'সুঁই-ফোঁড়ার মতো বাদামী দাগ', text: 'পাতার মাঝ বরাবর ভুরু-ভুরু বাদামী দাগ, দুই প্রান্তে ধূসর কেন্দ্র — ধানের ব্লাস্ট (হাওয়া) রোগের আলামত। নমুনা সংগ্রহ করা হলো!' },
  7: { title: 'পাতার কিনারায় ঢেউখেলানো হলুদ দাগ', text: 'পাতার কিনারা বরাবর পানি-ভেজা হলুদ সীমানা — ব্যাকটেরিয়াজনিত ধসা রোগ (BLB)-এর চেনা আলামত। নমুনা সংগ্রহ করা হলো!' },
  12: { title: 'শীষের গলা কালচে পচন', text: 'শীষের গোড়ায় কালচে ভেজা পচন আর ভেতরে ফাঁপা কাণ্ড — মাজরা পোকা বা শীষ-পচা সন্দেহ করা যায়। নমুনা সংগ্রহ করা হলো!' },
  18: { title: 'মরা কুঁড়ি (Deadheart) ও ফাঁপা কাণ্ড', text: 'কেন্দ্রের নতুন পাতা শুকিয়ে মরা কুঁড়ির মতো, টানলে সহজে ওঠে — কাণ্ড-ছিদ্রকারী মাজরা পোকার আলামত। নমুনা সংগ্রহ করা হলো!' },
  24: { title: 'গোল খয়েরা দাগ, মাঝে ধূসর বিন্দু', text: 'পাতায় ছোট গোল লালচে-বাদামী দাগ, মাঝে ধূসর বিন্দু — খয়েরা দাগ (Brown Spot) রোগের আলামত। নমুনা সংগ্রহ করা হলো!' },
};

const FLAVOR_SPOTS: { id: string; x: number; y: number; title: string; text: string }[] = [
  { id: 'frog', x: 21, y: 6, title: 'ধানের ব্যাঙ', text: 'শুধুই বন্ধু! ব্যাঙ রাতে ধানের মাছি ও মাজরা-মথ শিকার করে — ব্যাঙ মারবেন না, এদের পাহারাই সস্তা জৈবিক নিয়ন্ত্রণ।' },
  { id: 'weed', x: 5, y: 10, title: 'দেশি আগাছা', text: 'দামি সার-পানি চুরি করা আগাছা। এখনই তুলে ফেলুন — হাতজালে শুঁড়সহ তোলা সবচেয়ে সস্তা ও নিরাপদ ব্যবস্থা।' },
  { id: 'snail', x: 9, y: 12, title: 'শামুকের ডিমের গোছা', text: 'গোলাপি ডিমের গোছা মানে পতাত্রশামুক বাড়ছে — সরিষা-পানি ছিটিয়ে বা হাতে তুলে নিয়ন্ত্রণ করুন।' },
  { id: 'fish', x: 12.5, y: 7.6, title: 'খালে মাছের ছপ', text: 'খালে মাছ থাকা মানে পানি এখনো প্রাণবন্ত। সেচ-নিষ্কাশনের মুখ পরীক্ষা করে নিন — জমিতে স্থায়ী পানি থাকলে শীষ-পচা বাড়ে।' },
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
}

interface PopupInfo { title: string; text: string }

export function FieldWorld({ difficulty, hotspots, soundEnabled, hintsUsed, onSymptomFound }: FieldWorldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [touchMode] = useState(() => typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window));
  const [items, setItems] = useState<number[]>([]);
  const [popup, setPopup] = useState<PopupInfo | null>(null);
  const [flavorToast, setFlavorToast] = useState<PopupInfo | null>(null);

  // mutable world state (kept out of React state for the 60fps loop)
  const playerRef = useRef({ x: 12.5, y: 5.5, dir: 1, walkPhase: 0 });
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
  const propsRef = useRef({ hotspots, soundEnabled, touchMode, onSymptomFound });
  propsRef.current = { hotspots, soundEnabled, touchMode, onSymptomFound };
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
    } else {
      const f = FLAVOR_SPOTS.find((s) => s.id === bestId)!;
      flavorFoundRef.current.add(f.id);
      floatsRef.current.push({ x: f.x, y: f.y - 0.6, t0: performance.now(), text: '👀 পরীক্ষা' });
      setFlavorToast({ title: f.title, text: f.text });
      playSound('click', propsRef.current.soundEnabled);
      if (flavorTimerRef.current) window.clearTimeout(flavorTimerRef.current);
      flavorTimerRef.current = window.setTimeout(() => setFlavorToast(null), 4500);
    }
  };

  // --- input, sizing and the render loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
        ctx!.fillStyle = '#2e6fa8';
        ctx!.fillRect(px, py, TILE, TILE);
        ctx!.fillStyle = 'rgba(140,200,240,0.5)';
        const off = Math.sin(now / 600 + x * 1.7 + y) * 4;
        ctx!.fillRect(px + 8 + off, py + 14, 14, 3);
        ctx!.fillRect(px + 30 - off, py + 34, 16, 3);
        return;
      }
      const base = t === BUND ? '#b5834a' : '#a5713f';
      ctx!.fillStyle = base;
      ctx!.fillRect(px, py, TILE, TILE);
      ctx!.fillStyle = t === BUND ? '#c89a5f' : '#96622f';
      for (let i = 0; i < 3; i++) {
        const hx = tileHash(x * 3 + i, y * 7 + i);
        const hy = tileHash(x * 5 + i, y * 11 + i);
        ctx!.fillRect(px + 4 + hx * (TILE - 12), py + 4 + hy * (TILE - 12), 5, 3);
      }
      if (t === BUND) { ctx!.fillStyle = 'rgba(255,255,255,0.14)'; ctx!.fillRect(px, py, TILE, 4); }
      void h;
    };

    const drawPlant = (x: number, y: number, sickNear: boolean) => {
      const px = x * TILE, py = y * TILE;
      const c1 = sickNear ? '#c9a83a' : '#57b657';
      const c2 = sickNear ? '#a98b2c' : '#3f9a3f';
      const c3 = sickNear ? '#8a7020' : '#2f7d32';
      ctx!.fillStyle = c3; ctx!.fillRect(px + 6, py + 30, 44, 20);
      ctx!.fillStyle = c2; ctx!.fillRect(px + 12, py + 18, 32, 14);
      ctx!.fillStyle = c1; ctx!.fillRect(px + 17, py + 6, 22, 14);
      ctx!.fillStyle = '#2f7d32'; ctx!.fillRect(px + 26, py + 20, 5, 30);
      if (sickNear) {
        ctx!.fillStyle = '#7a451c';
        ctx!.fillRect(px + 20, py + 10, 4, 3);
        ctx!.fillRect(px + 30, py + 24, 5, 3);
        ctx!.fillRect(px + 14, py + 34, 4, 3);
      }
    };

    const drawTree = (x: number, y: number) => {
      const px = x * TILE, py = y * TILE;
      ctx!.fillStyle = '#6b4226'; ctx!.fillRect(px + 24, py + 30, 10, 22);
      ctx!.fillStyle = '#2e7d32'; ctx!.fillRect(px + 8, py + 6, 42, 30);
      ctx!.fillStyle = '#3f9a3f'; ctx!.fillRect(px + 14, py + 0, 30, 12);
    };

    const drawFlavor = (f: typeof FLAVOR_SPOTS[number], now: number) => {
      const px = f.x * TILE, py = f.y * TILE;
      ctx!.save();
      if (f.id === 'frog') {
        ctx!.fillStyle = '#4caf50';
        ctx!.beginPath(); ctx!.ellipse(px + 14, py + 40, 12, 8, 0, 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = '#0b3d0b';
        ctx!.fillRect(px + 8, py + 34, 3, 3); ctx!.fillRect(px + 16, py + 34, 3, 3);
      } else if (f.id === 'weed') {
        ctx!.strokeStyle = '#5aa64a'; ctx!.lineWidth = 3;
        for (const [dx, dy] of [[-6, 0], [0, -4], [6, 0]] as const) {
          ctx!.beginPath(); ctx!.moveTo(px + 16 + dx, py + 44); ctx!.quadraticCurveTo(px + 16 + dx, py + 30, px + 16 + dx + dy * 0.2, py + 24); ctx!.stroke();
        }
      } else if (f.id === 'snail') {
        ctx!.fillStyle = '#f2c9cf';
        for (const [dx, dy] of [[0, 0], [7, 2], [3, 6], [9, 7], [1, -5]] as const) {
          ctx!.beginPath(); ctx!.arc(px + 12 + dx, py + 38 + dy, 3, 0, Math.PI * 2); ctx!.fill();
        }
      } else if (f.id === 'fish') {
        ctx!.strokeStyle = 'rgba(220,240,255,0.8)'; ctx!.lineWidth = 2;
        const r = 6 + Math.sin(now / 300) * 3;
        ctx!.beginPath(); ctx!.arc(px, py, r, 0, Math.PI * 2); ctx!.stroke();
        ctx!.beginPath(); ctx!.arc(px, py, r + 8, 0, Math.PI * 2); ctx!.stroke();
        ctx!.fillStyle = '#264d33';
        ctx!.beginPath(); ctx!.ellipse(px, py, 8, 4, 0, 0, Math.PI * 2); ctx!.fill();
      }
      ctx!.restore();
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { w, h, dpr } = viewRef.current;

      // --- update player ---
      const k = keysRef.current;
      let vx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
      let vy = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);
      vx += joyRef.current.x; vy += joyRef.current.y;
      const len = Math.hypot(vx, vy);
      const p = playerRef.current;
      if (len > 0.15) {
        const s = Math.min(1, len) * 4.3;
        const nx = p.x + (vx / len) * s * dt;
        const ny = p.y + (vy / len) * s * dt;
        if (!blocked(nx, p.y)) p.x = nx;
        if (!blocked(p.x, ny)) p.y = ny;
        if (vx !== 0) p.dir = vx > 0 ? 1 : -1;
        p.walkPhase += dt * 10;
        const snd = propsRef.current.soundEnabled;
        if (snd && now - lastWalkRef.current > 380) { lastWalkRef.current = now; playSound('walk', true); }
      } else {
        p.walkPhase = 0;
      }
      p.x = Math.max(0.4, Math.min(MAP_W - 0.4, p.x));
      p.y = Math.max(0.4, Math.min(MAP_H - 0.4, p.y));

      // --- camera ---
      const mapPxW = MAP_W * TILE, mapPxH = MAP_H * TILE;
      const camX = mapPxW <= w ? (mapPxW - w) / 2 : Math.max(0, Math.min(p.x * TILE - w / 2, mapPxW - w));
      const camY = mapPxH <= h ? (mapPxH - h) / 2 : Math.max(0, Math.min(p.y * TILE - h / 2, mapPxH - h));
      camRef.current = { x: camX, y: camY };

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      ctx!.save();
      ctx!.translate(-camX, -camY);

      // visible tile range
      const x0 = Math.max(0, Math.floor(camX / TILE) - 1), x1 = Math.min(MAP_W - 1, Math.ceil((camX + w) / TILE) + 1);
      const y0 = Math.max(0, Math.floor(camY / TILE) - 1), y1 = Math.min(MAP_H - 1, Math.ceil((camY + h) / TILE) + 1);

      // ground
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) drawTile(x, y, mapRef.current[y][x], now);
      }

      // cloud shadows (under everything else)
      for (const c of CLOUDS) {
        const cx = c.x * TILE, cy = c.y * TILE;
        ctx!.fillStyle = 'rgba(10,25,15,0.12)';
        ctx!.fillRect(cx + 26, cy + 66, c.w * TILE * 0.9, TILE * 0.8);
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
          drawPlant(x, y, sickNear);
          if (sickId >= 0 && foundRef.current.has(sickId)) {
            // collected flag
            ctx!.fillStyle = '#e2b13c'; ctx!.fillRect(x * TILE + 44, y * TILE + 10, 3, 30);
            ctx!.fillStyle = '#22c55e';
            ctx!.beginPath();
            ctx!.moveTo(x * TILE + 47, y * TILE + 12);
            ctx!.lineTo(x * TILE + 62, y * TILE + 18);
            ctx!.lineTo(x * TILE + 47, y * TILE + 24);
            ctx!.closePath(); ctx!.fill();
          }
        }
      }

      // trees + flavour objects
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) if (mapRef.current[y][x] === TREE) drawTree(x, y);
      }
      for (const f of FLAVOR_SPOTS) {
        if (!flavorFoundRef.current.has(f.id)) drawFlavor(f, now);
        else { ctx!.fillStyle = 'rgba(34,197,94,0.8)'; ctx!.font = 'bold 14px sans-serif'; ctx!.fillText('✓', f.x * TILE - 4, f.y * TILE + 16); }
      }

      // hint beacon (light pillar + rings)
      const b = beaconRef.current;
      if (b && now < b.until) {
        const age = (b.until - now) / 1000;
        ctx!.fillStyle = `rgba(250,204,21,${0.16 + 0.08 * Math.sin(now / 150)})`;
        ctx!.fillRect(b.x * TILE - 14, b.y * TILE - 120, 28, 150);
        ctx!.strokeStyle = 'rgba(250,204,21,0.7)';
        ctx!.lineWidth = 3;
        const rr = (1 - (age % 1)) * 46 + 8;
        ctx!.beginPath(); ctx!.arc(b.x * TILE, b.y * TILE + 8, rr, 0, Math.PI * 2); ctx!.stroke();
      }

      // --- player (blocky farmer) ---
      const px = p.x * TILE, py = p.y * TILE;
      const bob = p.walkPhase > 0 ? Math.abs(Math.sin(p.walkPhase)) * 3 : 0;
      const legLift = p.walkPhase > 0 ? Math.sin(p.walkPhase) * 4 : 0;
      ctx!.fillStyle = 'rgba(10,20,10,0.3)';
      ctx!.beginPath(); ctx!.ellipse(px, py + 4, 16, 6, 0, 0, Math.PI * 2); ctx!.fill();
      ctx!.fillStyle = '#5b4636';
      ctx!.fillRect(px - 10, py - 14 - Math.max(0, legLift), 8, 14 - Math.max(0, legLift));
      ctx!.fillRect(px + 2, py - 14 - Math.max(0, -legLift), 8, 14 - Math.max(0, -legLift));
      ctx!.fillStyle = '#2e7d32'; ctx!.fillRect(px - 13, py - 30 - bob, 26, 18);
      ctx!.fillStyle = '#e2b13c'; ctx!.fillRect(px - 13, py - 24 - bob, 26, 4);
      ctx!.fillStyle = '#d9a066'; ctx!.fillRect(px - 9, py - 44 - bob, 18, 15);
      ctx!.fillStyle = '#0b1f0b';
      ctx!.fillRect(px - 6 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      ctx!.fillRect(px + 3 + (p.dir > 0 ? 2 : 0), py - 38 - bob, 3, 3);
      ctx!.fillStyle = '#e7c14f'; ctx!.fillRect(px - 14, py - 48 - bob, 28, 7);
      ctx!.fillRect(px - 8, py - 54 - bob, 16, 7);

      // floating collect texts
      floatsRef.current = floatsRef.current.filter((f) => now - f.t0 < 1100);
      ctx!.font = 'bold 15px sans-serif';
      ctx!.textAlign = 'center';
      for (const f of floatsRef.current) {
        const a = 1 - (now - f.t0) / 1100;
        ctx!.fillStyle = `rgba(250,204,21,${a})`;
        ctx!.fillText(f.text, f.x * TILE, f.y * TILE - 14 - (now - f.t0) / 60);
      }
      ctx!.textAlign = 'left';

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
        ctx!.font = 'bold 13px sans-serif';
        const tw = ctx!.measureText(label).width + 18;
        const bx = Math.min(Math.max(prompt.x * TILE - tw / 2, 4), mapPxW - tw - 4);
        const by = prompt.y * TILE - 40;
        ctx!.fillStyle = 'rgba(8,30,18,0.92)';
        ctx!.beginPath(); ctx!.roundRect(bx, by, tw, 26, 8); ctx!.fill();
        ctx!.strokeStyle = 'rgba(250,204,21,0.9)'; ctx!.lineWidth = 2; ctx!.stroke();
        ctx!.fillStyle = '#fde68a';
        ctx!.fillText(label, bx + 9, by + 18);
      }
      ctx!.restore();

      // --- minimap (top-right) ---
      const mw = Math.min(150, w / 3), ms = mw / MAP_W, mh = MAP_H * ms;
      const mx = w - mw - 12, my = 12;
      ctx!.fillStyle = 'rgba(6,20,12,0.85)';
      ctx!.beginPath(); ctx!.roundRect(mx - 6, my - 6, mw + 12, mh + 12, 10); ctx!.fill();
      ctx!.strokeStyle = 'rgba(250,204,21,0.4)'; ctx!.stroke();
      for (let y = 0; y < MAP_H; y++) {
        for (let x = 0; x < MAP_W; x++) {
          const t = mapRef.current[y][x];
          ctx!.fillStyle = t === WATER ? '#2e6fa8' : t === PLANT ? '#2f7d32' : t === TREE ? '#1f5c25' : t === BUND ? '#8a5a34' : '#6b4a2a';
          ctx!.fillRect(mx + x * ms, my + y * ms, ms + 0.5, ms + 0.5);
        }
      }
      for (const id of foundRef.current) {
        const s = SICK_SPOTS[id];
        ctx!.fillStyle = '#22c55e';
        ctx!.fillRect(mx + s.x * ms - 1, my + s.y * ms - 1, ms + 2, ms + 2);
      }
      ctx!.fillStyle = '#ffffff';
      ctx!.beginPath(); ctx!.arc(mx + p.x * ms, my + p.y * ms, 3.2, 0, Math.PI * 2); ctx!.fill();
      ctx!.strokeStyle = '#facc15'; ctx!.lineWidth = 1.5; ctx!.stroke();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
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
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-emerald-950">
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

      {/* HUD: hotbar */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-xl border-2 border-white/25 bg-emerald-950/85 p-1.5 shadow-xl">
        {hotspots.map((id, i) => {
          const got = items.includes(id);
          return (
            <div key={id} title={got ? SYMPTOM_INFO[id]?.title : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-md border-2 ${got ? 'border-yellow-300 bg-emerald-400 shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)]' : 'border-t-white/25 border-l-white/25 border-b-black/40 border-r-black/40 bg-black/40'}`}>
              {got ? <Sprout className="h-5 w-5 text-green-950" /> : <span className="text-[10px] font-black text-white/40">{i + 1}</span>}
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

      {/* touch controls */}
      {touchMode && (
        <>
          <div ref={joyBaseRef}
            onPointerDown={onJoyDown} onPointerMove={onJoyMove} onPointerUp={onJoyUp} onPointerCancel={onJoyUp}
            className="absolute bottom-14 left-4 z-10 h-28 w-28 touch-none rounded-full border-2 border-white/25 bg-emerald-950/60">
            <div ref={knobRef} className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/40 bg-emerald-400/80" />
          </div>
          <button onClick={interact}
            className="absolute bottom-16 right-4 z-10 flex h-20 w-20 touch-none flex-col items-center justify-center gap-1 rounded-full border-2 border-t-white/30 border-l-white/30 border-b-black/50 border-r-black/50 bg-yellow-400 text-green-950 shadow-xl transition active:scale-95">
            <Search className="h-6 w-6" />
            <span className="text-[11px] font-black leading-none">পরীক্ষা</span>
          </button>
        </>
      )}
    </div>
  );
}
