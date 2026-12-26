/**
 * src/games3d/FieldSnake3D.tsx — "ফিল্ড স্নেক ৩ডি" (Field Snake 3D)
 *
 * A real three.js snake game on a walkable rice-field grid. The snake eats
 * healthy grain (সুষম দানা) and irrigation drops (সেচ), and must avoid the
 * diseased leaves (রোগাক্ত পাতা) that appear as the field grows crowded —
 * a soft lesson in keeping disease sources out of the crop.
 *
 * While a round is running the parent App hides its own header/footer bars
 * (immersive mode) via the onImmersive callback.
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import * as THREE from 'three';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw, Share2, Star, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound } from '../sound';
import { useArcade, type ArcadeGameId } from '../arcade/store';
import { addFieldLights, createGameRenderer, disposeTree, newDragState, dragUpdate, toBn, spawnBurst, type Burst } from './three-utils';
import type { AppLanguage } from '../i18n';
import { speakDevice } from '../speech';

// --- geometry ---------------------------------------------------------------
const GRID = 13;                 // playable cells per side (odd → centred)
const HALF = (GRID - 1) / 2;
const CELL = 1.12;               // world units per cell
const cellToWorld = (c: number) => (c - HALF) * CELL;

type Phase = 'menu' | 'playing' | 'paused' | 'over';
type ItemKind = 'grain' | 'water' | 'hazard';
interface Vec { x: number; z: number }
interface Item { kind: ItemKind; cell: Vec; group: THREE.Group; bornAt: number }

interface Props {
  language: AppLanguage;
  soundEnabled: boolean;
  readAloud: boolean;
  onBack: () => void;
  onImmersive: (playing: boolean) => void;
  onUnlockAchievement: (id: string) => void;
  /** Share the finished run: result card + this game's deep link. */
  onShareResult?: (score: number) => void;
  /** Open the shared rating modal with this game's score. */
  onRateGame?: (score: number) => void;
}

const keyOf = (v: Vec) => `${v.x},${v.z}`;

export default function FieldSnake3D({ language, soundEnabled, readAloud, onBack, onImmersive, onUnlockAchievement, onShareResult, onRateGame }: Props) {
  const bn = language === 'bn';
  const t = (bnText: string, enText: string): string => (bn ? bnText : enText);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { state: arcade, recordGameResult } = useArcade();

  const [phase, setPhase] = useState<Phase>('menu');
  const [score, setScore] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const phaseRef = useRef<Phase>('menu');
  const setPhaseBoth = (p: Phase) => { phaseRef.current = p; setPhase(p); };
  const restartGameRef = useRef<(() => void) | null>(null);
  const soundRef = useRef(soundEnabled);
  const readAloudRef = useRef(readAloud);
  soundRef.current = soundEnabled;
  readAloudRef.current = readAloud;

  useEffect(() => { onImmersive(phase === 'playing'); }, [phase, onImmersive]);

  // --- mutable game state ----------------------------------------------------
  const snakeRef = useRef<Vec[]>([]);
  const prevSnakeRef = useRef<Vec[]>([]);
  const dirRef = useRef<Vec>({ x: 1, z: 0 });
  const dirQueueRef = useRef<Vec[]>([]);
  const grewRef = useRef(0);
  const itemsRef = useRef<Item[]>([]);
  const tickAccRef = useRef(0);
  const intervalRef = useRef(0.24);
  const scoreRef = useRef(0);
  const recordedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);
  const segMeshesRef = useRef<THREE.Mesh[]>([]);
  const camTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const dragRef = useRef(newDragState());
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  // Lightweight feedback effects, owned by this scene and disposed as they expire.
  const burstsRef = useRef<Burst[]>([]);
  const shakeRef = useRef(0);
  const headPulseRef = useRef(0);
  const bestRef = useRef(0);
  bestRef.current = arcade.bestScores['snake3d'] ?? 0;

  const showToast = (msg: string) => {
    setToast(msg);
    if (readAloudRef.current) speakDevice(msg, bn ? 'bn-BD' : 'en-US');
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1600);
  };

  // ---------------------------------------------------------------------------
  // three.js scene — built once on mount, torn down on unmount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = createGameRenderer(canvas, { shadows: true, toneMapping: true });
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b3524);
    scene.fog = new THREE.Fog(0x0b3524, 22, 40);
    addFieldLights(scene, 20);

    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
    camera.position.set(0, 12, 12);
    camera.lookAt(0, 0, 0);

    // --- field: checker paddy + bunds + outer scenery ------------------------
    const groundGroup = new THREE.Group();
    const tileGeo = new THREE.BoxGeometry(CELL * 0.96, 0.14, CELL * 0.96);
    const tileMat = new THREE.MeshLambertMaterial();
    const tiles = new THREE.InstancedMesh(tileGeo, tileMat, GRID * GRID);
    const m4 = new THREE.Matrix4();
    const cA = new THREE.Color(0x2f7d33);
    const cB = new THREE.Color(0x256828);
    let idx = 0;
    for (let x = 0; x < GRID; x++) {
      for (let z = 0; z < GRID; z++) {
        m4.setPosition(cellToWorld(x), 0.07, cellToWorld(z));
        tiles.setMatrixAt(idx, m4);
        tiles.setColorAt(idx, (x + z) % 2 === 0 ? cA : cB);
        idx++;
      }
    }
    tiles.receiveShadow = true;
    groundGroup.add(tiles);

    // bunds around the field
    const bundMat = new THREE.MeshLambertMaterial({ color: 0x8a5a33 });
    const span = GRID * CELL + CELL * 0.6;
    const mkBund = (w: number, d: number, px: number, pz: number) => {
      const bund = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), bundMat);
      bund.position.set(px, 0.3, pz);
      bund.castShadow = true;
      bund.receiveShadow = true;
      groundGroup.add(bund);
    };
    mkBund(span, CELL * 0.6, 0, -(HALF + 1.3) * CELL);
    mkBund(span, CELL * 0.6, 0, (HALF + 1.3) * CELL);
    mkBund(CELL * 0.6, span, -(HALF + 1.3) * CELL, 0);
    mkBund(CELL * 0.6, span, (HALF + 1.3) * CELL, 0);

    // scenery outside the bunds: blocky rice tufts + a couple of trees
    const tuftMat = new THREE.MeshLambertMaterial({ color: 0x3fa34d });
    const tuftGeo = new THREE.ConeGeometry(0.34, 1.1, 5);
    for (let i = 0; i < 26; i++) {
      const tuft = new THREE.Mesh(tuftGeo, tuftMat);
      const ring = HALF + 2.2 + Math.random() * 6;
      const a = Math.random() * Math.PI * 2;
      tuft.position.set(Math.cos(a) * ring * CELL, 0.55, Math.sin(a) * ring * CELL);
      tuft.rotation.y = Math.random() * Math.PI;
      groundGroup.add(tuft);
    }
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x2e8b57 });
    for (const [tx, tz] of [[-11, -9], [11, 10], [-10, 11], [12, -10]] as const) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.5), trunkMat);
      trunk.position.y = 0.8;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.4, 1.7), leafMat);
      crown.position.y = 2.3;
      trunk.castShadow = true;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(tx, 0, tz);
      groundGroup.add(tree);
    }
    scene.add(groundGroup);

    // --- snake segment pool ---------------------------------------------------
    const segGeo = new THREE.BoxGeometry(CELL * 0.82, CELL * 0.7, CELL * 0.82);
    const bodyMatA = new THREE.MeshLambertMaterial({ color: 0x8fd14f });
    const bodyMatB = new THREE.MeshLambertMaterial({ color: 0x5da832 });
    const headMat = new THREE.MeshLambertMaterial({ color: 0xc9e265 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
    const eyeGeo = new THREE.SphereGeometry(0.09, 10, 10);

    const makeSegmentMesh = (head: boolean): THREE.Mesh => {
      const seg = new THREE.Mesh(segGeo, head ? headMat : bodyMatA);
      if (!head) seg.material = bodyMatB;
      seg.castShadow = true;
      seg.receiveShadow = true;
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-CELL * 0.28, CELL * 0.4, -CELL * 0.3);
      eyeR.position.set(CELL * 0.28, CELL * 0.4, -CELL * 0.3);
      seg.add(eyeL, eyeR);
      scene.add(seg);
      return seg;
    };

    // --- item factories -------------------------------------------------------
    const stemMat = new THREE.MeshLambertMaterial({ color: 0x2f7d33 });
    const grainMat = new THREE.MeshLambertMaterial({ color: 0xffc53d, emissive: 0x7a5200 });
    const waterMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
    const hazardMat = new THREE.MeshLambertMaterial({ color: 0xb45309, emissive: 0x4a2005 });

    const makeGrain = (): THREE.Group => {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.7, 6), stemMat);
      stem.position.y = 0.4;
      const grain = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), grainMat);
      grain.position.y = 0.86;
      grain.castShadow = true;
      g.add(stem, grain);
      return g;
    };
    const makeWater = (): THREE.Group => {
      const g = new THREE.Group();
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), waterMat);
      drop.scale.y = 1.4;
      drop.position.y = 0.5;
      drop.castShadow = true;
      g.add(drop);
      return g;
    };
    const makeHazard = (): THREE.Group => {
      const g = new THREE.Group();
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 6), hazardMat);
      leaf.position.y = 0.45;
      leaf.rotation.z = 0.5;
      leaf.castShadow = true;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6), hazardMat);
      stem.position.y = 0.2;
      g.add(stem, leaf);
      return g;
    };
    const factories: Record<ItemKind, () => THREE.Group> = { grain: makeGrain, water: makeWater, hazard: makeHazard };

    // --- game logic helpers ----------------------------------------------------
    const snakeCells = () => new Set(snakeRef.current.map(keyOf));
    const occupied = (cell: Vec) => {
      if (snakeCells().has(keyOf(cell))) return true;
      return itemsRef.current.some((it) => keyOf(it.cell) === keyOf(cell));
    };
    const randomFreeCell = (): Vec => {
      for (let tries = 0; tries < 80; tries++) {
        const cell = { x: Math.floor(Math.random() * GRID), z: Math.floor(Math.random() * GRID) };
        if (!occupied(cell)) return cell;
      }
      return { x: 0, z: 0 };
    };
    const spawnItem = (kind: ItemKind, now: number) => {
      const cell = randomFreeCell();
      const group = factories[kind]();
      group.position.set(cellToWorld(cell.x), 0.12, cellToWorld(cell.z));
      scene.add(group);
      itemsRef.current.push({ kind, cell, group, bornAt: now });
    };
    const removeItem = (item: Item) => {
      scene.remove(item.group);
      disposeTree(item.group);
      itemsRef.current = itemsRef.current.filter((it) => it !== item);
    };

    const resetGame = () => {
      segMeshesRef.current.forEach((m) => { scene.remove(m); });
      segMeshesRef.current = [];
      itemsRef.current.slice().forEach((it) => removeItem(it));
      snakeRef.current = [
        { x: HALF - 2, z: HALF },
        { x: HALF - 3, z: HALF },
        { x: HALF - 4, z: HALF },
        { x: HALF - 5, z: HALF },
      ];
      prevSnakeRef.current = snakeRef.current.map((c) => ({ ...c }));
      dirRef.current = { x: 1, z: 0 };
      dirQueueRef.current = [];
      grewRef.current = 0;
      tickAccRef.current = 0;
      intervalRef.current = 0.24;
      scoreRef.current = 0;
      setScore(0);
      recordedRef.current = false;
      for (let i = 0; i < snakeRef.current.length; i++) {
        const mesh = makeSegmentMesh(i === 0);
        segMeshesRef.current.push(mesh);
      }
      const now = clock.elapsedTime;
      spawnItem('grain', now);
    };

    // --- per-tick simulation ----------------------------------------------------
    const stepGame = (now: number) => {
      // consume queued direction
      while (dirQueueRef.current.length) {
        const next = dirQueueRef.current.shift()!;
        if (next.x !== -dirRef.current.x || next.z !== -dirRef.current.z) { dirRef.current = next; break; }
      }
      const head = snakeRef.current[0];
      const nxt: Vec = { x: head.x + dirRef.current.x, z: head.z + dirRef.current.z };

      const hitWall = nxt.x < 0 || nxt.x >= GRID || nxt.z < 0 || nxt.z >= GRID;
      const bodyMinusTail = snakeRef.current.slice(0, snakeRef.current.length - (grewRef.current > 0 ? 0 : 1));
      const hitSelf = bodyMinusTail.some((c) => keyOf(c) === keyOf(nxt));
      const hitItem = itemsRef.current.find((it) => keyOf(it.cell) === keyOf(nxt));
      if (hitWall || hitSelf || hitItem?.kind === 'hazard') {
        const cx = Math.min(GRID - 1, Math.max(0, nxt.x));
        const cz = Math.min(GRID - 1, Math.max(0, nxt.z));
        burstsRef.current.push(spawnBurst(scene, new THREE.Vector3(cellToWorld(cx), 0.5, cellToWorld(cz)), 0xef4444, 14));
        shakeRef.current = 0.3;
        gameOver();
        return;
      }

      prevSnakeRef.current = snakeRef.current.map((c) => ({ ...c }));
      snakeRef.current.unshift(nxt);
      if (grewRef.current > 0) grewRef.current--;
      else snakeRef.current.pop();

      if (hitItem) {
        const burstPos = new THREE.Vector3(cellToWorld(hitItem.cell.x), 0.5, cellToWorld(hitItem.cell.z));
        headPulseRef.current = 0.18;
        if (hitItem.kind === 'grain') {
          scoreRef.current += 10;
          grewRef.current += 1;
          playSound('success', soundRef.current);
          showToast(t('সুষম দানা! +১০', 'Healthy grain! +10'));
          burstsRef.current.push(spawnBurst(scene, burstPos, 0xffc53d, 12));
          removeItem(hitItem);
          spawnItem('grain', now);
          if (Math.random() < 0.35) spawnItem('water', now);
          if (snakeRef.current.length >= 7 && itemsRef.current.filter((i) => i.kind === 'hazard').length < 2) {
            spawnItem('hazard', now);
          }
          intervalRef.current = Math.max(0.13, 0.24 - scoreRef.current * 0.0007);
        } else if (hitItem.kind === 'water') {
          scoreRef.current += 5;
          playSound('success', soundRef.current);
          showToast(t('সেচ পেল! +৫', 'Irrigation! +5'));
          burstsRef.current.push(spawnBurst(scene, burstPos, 0x38bdf8, 10));
          removeItem(hitItem);
        }
        setScore(scoreRef.current);
      }

      // hazards wander every so often
      if (now - lastHazardMoveRef.current > 3.5) {
        lastHazardMoveRef.current = now;
        itemsRef.current.filter((it) => it.kind === 'hazard').forEach((hz) => {
          const dirs: Vec[] = [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }];
          for (let i = 0; i < 4; i++) {
            const d = dirs[Math.floor(Math.random() * 4)];
            const nc = { x: hz.cell.x + d.x, z: hz.cell.z + d.z };
            if (nc.x >= 0 && nc.x < GRID && nc.z >= 0 && nc.z < GRID && !occupied(nc)) {
              hz.cell = nc;
              hz.group.position.set(cellToWorld(nc.x), 0.12, cellToWorld(nc.z));
              break;
            }
          }
        });
      }
    };

    const gameOver = () => {
      playSound('error', soundRef.current);
      if (readAloudRef.current) speakDevice(t('খেলা শেষ। শিক্ষা: রোগাক্রান্ত পাতা ও ফসলের অবশিষ্টাংশ নিয়মিত পর্যবেক্ষণ করে সরিয়ে ফেলুন।', 'Game over. Lesson: scout regularly and remove diseased leaves and infected crop residue.'), bn ? 'bn-BD' : 'en-US');
      const isNewBest = scoreRef.current > 0 && scoreRef.current > bestRef.current;
      if (!recordedRef.current) {
        recordedRef.current = true;
        const unlocked = recordGameResult('snake3d' as ArcadeGameId, scoreRef.current);
        unlocked.forEach(onUnlockAchievement);
      }
      setPhaseBoth('over');
      if (isNewBest) {
        window.setTimeout(() => {
          confetti({ particleCount: 90, spread: 75, startVelocity: 38, origin: { y: 0.6 }, colors: ['#ffc53d', '#8fd14f', '#38bdf8', '#fff3c4'] });
        }, 350);
      }
    };
    const lastHazardMoveRef = { current: 0 } as { current: number };
    const resize = () => {
      const w = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const clock = new THREE.Clock();
    let raf = 0;
    const tmpHead = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      const now = clock.elapsedTime;

      // gentle item bobbing
      itemsRef.current.forEach((it) => {
        it.group.position.y = 0.12 + Math.sin(now * 3 + it.bornAt * 7) * 0.05;
      });

      const warn = 0.35 + Math.sin(now * 6) * 0.25;
      hazardMat.emissive.setRGB(0.29 * warn, 0.08 * warn, 0.02 * warn);
      burstsRef.current = burstsRef.current.filter((burst) => {
        const alive = burst.update(dt);
        if (!alive) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          (burst.points.material as THREE.Material).dispose();
        }
        return alive;
      });
      if (headPulseRef.current > 0) headPulseRef.current = Math.max(0, headPulseRef.current - dt);

      if (phaseRef.current === 'playing') {
        tickAccRef.current += dt;
        while (tickAccRef.current >= intervalRef.current) {
          tickAccRef.current -= intervalRef.current;
          stepGame(now);
          if (phaseRef.current !== 'playing') break;
        }
        const progress = Math.min(1, tickAccRef.current / intervalRef.current);
        const n = segMeshesRef.current.length;
        for (let i = 0; i < n; i++) {
          const seg = segMeshesRef.current[i];
          const cur = snakeRef.current[i];
          const prev = prevSnakeRef.current[Math.min(i, prevSnakeRef.current.length - 1)] ?? cur;
          seg.position.set(
            THREE.MathUtils.lerp(cellToWorld(prev.x), cellToWorld(cur.x), progress),
            0.45,
            THREE.MathUtils.lerp(cellToWorld(prev.z), cellToWorld(cur.z), progress),
          );
        }
        // snake slither wiggle on the head
        const headMesh = segMeshesRef.current[0];
        if (headMesh && snakeRef.current.length) {
          const h = snakeRef.current[0];
          const angle = Math.atan2(dirRef.current.x, dirRef.current.z);
          headMesh.rotation.y = angle + Math.sin(now * 10) * 0.06;
          const pulseT = headPulseRef.current / 0.18;
          const pulse = pulseT > 0 ? Math.sin(pulseT * Math.PI) * 0.28 : 0;
          headMesh.scale.setScalar(1 + pulse);
          tmpHead.set(cellToWorld(h.x), 0.45, cellToWorld(h.z));
          camTargetRef.current.lerp(tmpHead, 0.08);
          const camGoalX = camTargetRef.current.x * 0.45;
          const camGoalZ = camTargetRef.current.z * 0.45;
          camera.position.x += (camGoalX - camera.position.x) * 0.06;
          camera.position.z += (camGoalZ + 11.5 - camera.position.z) * 0.06;
          camera.position.y += (11 - camera.position.y) * 0.05;
          camera.lookAt(camTargetRef.current.x, 0.3, camTargetRef.current.z);
        }
      } else {
        // menu/pause: slow scenic orbit
        const a = now * 0.12;
        camera.position.set(Math.sin(a) * 15, 12.5, Math.cos(a) * 15);
        camera.lookAt(0, 0.5, 0);
      }

      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt);
        const magnitude = shakeRef.current * 0.5;
        camera.position.x += (Math.random() - 0.5) * magnitude;
        camera.position.y += (Math.random() - 0.5) * magnitude;
      }

      renderer.render(scene, camera);
    };
    restartGameRef.current = () => resetGame();
    resetGame();
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      disposeTree(scene);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- input --------------------------------------------------------------------
  const pushDir = (d: Vec) => {
    if (phaseRef.current !== 'playing') return;
    if (dirQueueRef.current.length < 2) dirQueueRef.current.push(d);
  };
  const togglePause = () => {
    if (phaseRef.current === 'playing') { playSound('click', soundEnabled); setPhaseBoth('paused'); }
    else if (phaseRef.current === 'paused') { playSound('click', soundEnabled); setPhaseBoth('playing'); }
  };
  const startGame = () => {
    playSound('click', soundEnabled);
    if (readAloud) speakDevice(t('নিয়ন্ত্রণ: তীর চিহ্ন, ডব্লিউ এ এস ডি, সোয়াইপ অথবা দিক নির্দেশক বোতাম ব্যবহার করুন। সুষম দানা ও সেচ সংগ্রহ করুন। রোগাক্রান্ত পাতা এড়িয়ে চলুন।', 'Controls: use arrow keys, W A S D, swipe, or the direction pad. Collect healthy grain and irrigation drops. Avoid diseased leaves.'), bn ? 'bn-BD' : 'en-US');
    restartGameRef.current?.();
    setPhaseBoth('playing');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const p = phaseRef.current;
      if (p === 'playing') {
        const k = e.key.toLowerCase();
        if (k === 'arrowup' || k === 'w') { pushDir({ x: 0, z: -1 }); e.preventDefault(); }
        else if (k === 'arrowdown' || k === 's') { pushDir({ x: 0, z: 1 }); e.preventDefault(); }
        else if (k === 'arrowleft' || k === 'a') { pushDir({ x: -1, z: 0 }); e.preventDefault(); }
        else if (k === 'arrowright' || k === 'd') { pushDir({ x: 1, z: 0 }); e.preventDefault(); }
        else if (k === 'p' || k === 'escape') togglePause();
      } else if (p === 'paused' && (e.key === 'p' || e.key === 'Escape')) togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundEnabled]);

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    dragUpdate(dragRef.current, e.nativeEvent);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (swipeStartRef.current) dragUpdate(dragRef.current, e.nativeEvent);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    dragRef.current.dragging = false;
    if (!start || phaseRef.current !== 'playing') return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 26 && Math.abs(dy) < 26) return;
    if (Math.abs(dx) > Math.abs(dy)) pushDir({ x: dx > 0 ? 1 : -1, z: 0 });
    else pushDir({ x: 0, z: dy > 0 ? 1 : -1 });
  };

  // ------------------------------------------------------------------ overlays
  const best = arcade.bestScores['snake3d'] ?? 0;
  const hudNode: ReactNode = (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 pl-14 pr-3 py-2.5 sm:pl-16 sm:pr-5">
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-yellow-400/25 bg-green-950/80 px-3.5 py-2 shadow-lg backdrop-blur">
        <span className="text-xs font-black text-yellow-300">{t('স্কোর', 'Score')}</span>
        <span className="text-lg font-black leading-none text-white">{toBn(score, bn)}</span>
        <span className="mx-1 h-4 w-px bg-white/15" />
        <Trophy className="h-3.5 w-3.5 text-yellow-400" />
        <span className="text-xs font-bold text-white/70">{t('সেরা', 'Best')} {toBn(Math.max(best, score), bn)}</span>
      </div>
      <button
        type="button"
        onClick={togglePause}
        className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-yellow-400/25 bg-green-950/80 text-yellow-200 shadow-lg backdrop-blur transition hover:bg-green-900"
        aria-label={phase === 'playing' ? t('থামান', 'Pause') : t('চালান', 'Resume')}
      >
        {phase === 'playing' ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </button>
    </div>
  );

  return (
    <div className={`relative mx-auto h-[100dvh] w-full max-w-full overflow-hidden bg-[#0b3524]`} role="application" aria-label={t('ফিল্ড স্নেক ৩ডি', 'Field Snake 3D')}>
      <button type="button" onClick={onBack} aria-label={t('সব গেমে ফিরে যান', 'Back to all games')} title={t('সব গেমে ফিরে যান', 'Back to all games')} className="absolute left-3 top-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-300/30 bg-green-950/90 text-yellow-200 shadow-xl backdrop-blur transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"><ArrowLeft className="h-5 w-5" /></button>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => { swipeStartRef.current = null; dragRef.current.dragging = false; }}
      />

      {hudNode}

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-1/2 top-16 z-10 -translate-x-1/2 rounded-full border border-emerald-300/40 bg-emerald-950/85 px-4 py-2 text-sm font-black text-emerald-100 shadow-xl backdrop-blur"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* D-pad (touch friendly; keys/swipe also work) */}
      {phase === 'playing' && (
        <div className="absolute bottom-5 left-1/2 z-10 grid -translate-x-1/2 grid-cols-3 gap-1.5 opacity-90">
          <span />
          <DPadBtn onPress={() => pushDir({ x: 0, z: -1 })} label={t('উপরে', 'Up')}><ChevronUp className="h-6 w-6" /></DPadBtn>
          <span />
          <DPadBtn onPress={() => pushDir({ x: -1, z: 0 })} label={t('বামে', 'Left')}><ChevronLeft className="h-6 w-6" /></DPadBtn>
          <span />
          <DPadBtn onPress={() => pushDir({ x: 1, z: 0 })} label={t('ডানে', 'Right')}><ChevronRight className="h-6 w-6" /></DPadBtn>
          <span />
          <DPadBtn onPress={() => pushDir({ x: 0, z: 1 })} label={t('নিচে', 'Down')}><ChevronDown className="h-6 w-6" /></DPadBtn>
          <span />
        </div>
      )}

      <AnimatePresence>
        {phase !== 'playing' && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-green-950/75 p-5 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-[2rem] border border-yellow-400/30 bg-gradient-to-br from-green-900 to-green-950 p-6 text-center shadow-2xl sm:p-8">
              {phase === 'menu' && (
                <>
                  <p className="text-4xl" aria-hidden>🐍🌾</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('ফিল্ড স্নেক ৩ডি', 'Field Snake 3D')}</h2>
                  <p className="mt-3 text-sm leading-6 text-white/70">
                    {t(
                      'ধানক্ষেতে সাপ চালিয়ে সুষম দানা (+১০) ও সেচের ফোঁটা (+৫) খুঁজে নিন। রোগাক্ত পাতায় (🟤) গেলে খেলা শেষ! মাঝেমধ্যে রোগাক্ত পাতা মাঠে ঢুকে পড়ে — এড়িয়ে চলুন।',
                      'Steer the snake across the paddy. Collect healthy grain (+10) and irrigation drops (+5). Touch a diseased leaf (brown) and the run ends — they wander in as the field gets crowded.',
                    )}
                  </p>
                  <p className="mt-3 text-xs font-bold text-yellow-200/90">
                    {t('নিয়ন্ত্রণ: তীর / WASD / সোয়াইপ / বোতাম · P = থামান', 'Controls: arrows / WASD / swipe / D-pad · P = pause')}
                  </p>
                  <StartButton onClick={startGame} label={t('খেলা শুরু করুন', 'Start playing')} />
                </>
              )}
              {phase === 'paused' && (
                <>
                  <h2 className="text-2xl font-black text-white">{t('খেলা থামানো হয়েছে', 'Paused')}</h2>
                  <p className="mt-2 text-sm text-white/65">{t('যখন প্রস্তুত, আবার শুরু করুন।', 'Resume when you are ready.')}</p>
                  <div className="mt-6 flex flex-col gap-2">
                    <StartButton onClick={() => { playSound('click', soundEnabled); setPhaseBoth('playing'); }} label={t('আবার চালান', 'Resume')} />
                    <GhostButton onClick={startGame} label={t('নতুন করে শুরু', 'Restart')} />
                  </div>
                </>
              )}
              {phase === 'over' && (
                <>
                  <p className="text-4xl" aria-hidden>🥀</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('খেলা শেষ!', 'Game over!')}</h2>
                  <p className="mt-4 text-4xl font-black text-yellow-300">{toBn(score, bn)}</p>
                  <p className="text-xs font-bold text-white/60">{t('সর্বোচ্চ', 'Best')} {toBn(Math.max(best, score), bn)}</p>
                  <p className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-100">
                    {t(
                      'শিক্ষা: রোগাক্ত পাতা মাঠে রেখে দিলে রোগ ছড়ায় — মাঠ ঘুরে দেখুন, আলামত সরান।',
                      'Lesson: diseased leaves left in the field spread trouble — scout the field and remove them.',
                    )}
                  </p>
                  <StartButton onClick={startGame} label={t('আবার খেলুন', 'Play again')} />
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onShareResult?.(score)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300/40 bg-emerald-500/15 px-4 py-3 text-sm font-black text-emerald-100 transition hover:bg-emerald-500/25 active:scale-95"
                    >
                      <Share2 className="h-4 w-4" /> {t('ফল শেয়ার করুন', 'Share result')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRateGame?.(score)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-yellow-400/40 bg-yellow-400/10 px-4 py-3 text-sm font-black text-yellow-200 transition hover:bg-yellow-400/20 active:scale-95"
                    >
                      <Star className="h-4 w-4" /> {t('রেট দিন', 'Rate this game')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DPadBtn({ onPress, label, children }: { onPress: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => { e.preventDefault(); onPress(); }}
      aria-label={label}
      className="flex h-14 w-14 items-center justify-center rounded-2xl border border-yellow-400/30 bg-green-950/70 text-yellow-200 shadow-lg backdrop-blur transition active:scale-90 active:bg-green-800"
    >
      {children}
    </button>
  );
}

export function StartButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 text-base font-black text-green-950 shadow-lg transition hover:bg-yellow-300 active:scale-95"
    >
      <RotateCcw className="h-5 w-5" />
      {label}
    </button>
  );
}

export function GhostButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-black text-white/80 transition hover:bg-white/10"
    >
      {label}
    </button>
  );
}
