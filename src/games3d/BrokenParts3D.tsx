/**
 * src/games3d/BrokenParts3D.tsx — "ভাঙা অংশ মেলান ৩ডি" (Broken Parts Match 3D)
 *
 * Tool-identification practice in 3D: a ghosted outline of a farm implement
 * stands on the workbench while four floating broken pieces orbit around it —
 * one belongs to the named implement, three are decoys from other tools.
 * Tap the matching piece and it flies in and snaps onto the ghost; pick
 * wrong and the piece shakes with a hint.
 *
 * Implements modelled from primitives: sprayer nozzle, power-tiller wheel,
 * sickle blade, knapsack pump handle, drum-seeder wheel, rake head.
 * During active rounds the parent App hides its header/footer (immersive).
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { ArrowLeft, Puzzle, RotateCcw, Share2, Star, Trophy } from 'lucide-react';
import { playSound } from '../sound';
import { useArcade } from '../arcade/store';
import { addFieldLights, createGameRenderer, disposeTree, newDragState, toBn } from './three-utils';
import type { AppLanguage } from '../i18n';
import { speakDevice } from '../speech';

const ROUND_SECONDS = 20;
const FLOAT_RADIUS = 3.7;

// --- tool definitions ----------------------------------------------------------
interface ToolDef {
  id: string;
  nameBn: string;
  nameEn: string;
  funcBn: string;
  funcEn: string;
  buildPieces: () => THREE.Group[]; // pieces positioned relative to the tool centre
}

const mat = (color: number, opts: { emissive?: number; transparent?: boolean; opacity?: number } = {}) =>
  new THREE.MeshLambertMaterial({ color, emissive: opts.emissive ?? 0x000000, ...(opts.transparent ? { transparent: true, opacity: opts.opacity ?? 0.2 } : {}) });

const mkMesh = (geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh => {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  return mesh;
};

const TOOLS: ToolDef[] = [
  {
    id: 'nozzle',
    nameBn: 'স্প্রে মেশিনের নজল',
    nameEn: 'Sprayer nozzle',
    funcBn: 'নজল ভাঙলে স্প্রের কণিকা ঠিক হয় না — রোগ নিয়ন্ত্রণে প্রথম যাচাই',
    funcEn: 'A worn nozzle spoils droplet size — check it first for good spray coverage',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.ConeGeometry(0.34, 0.7, 10), mat(0xd1d5db), 0, 0.35, 0)); g.add(mkMesh(new THREE.CylinderGeometry(0.1, 0.16, 0.3, 8), mat(0x6b7280), 0, -0.15, 0)); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.9, 1.1, 0.5), mat(0x60a5fa), 0, 0.1, 0)); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.TorusGeometry(0.5, 0.09, 8, 20), mat(0x24303c), 0, 0, 0)); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), mat(0x92400e), 0, 0, 0)); return g; })(),
    ],
  },
  {
    id: 'tillerWheel',
    nameBn: 'পাওয়ার টিলারের চাকা',
    nameEn: 'Power tiller wheel',
    funcBn: 'টিলারের চাকার দাঁত ক্ষয় হলে জমি ঠিকমতো কষা যায় না',
    funcEn: 'Worn wheel lugs cannot till the soil evenly',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.TorusGeometry(0.62, 0.16, 10, 22), mat(0x3f3f46))); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(mkMesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), mat(0x52525b), Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0)); } g.add(mkMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 10), mat(0x71717a))); g.children[2].rotation.x = Math.PI / 2; return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(1.0, 0.7, 0.7), mat(0xdc2626))); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 8), mat(0x52525b))); g.children[0].rotation.z = Math.PI / 2; return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.45, 0.6, 0.3), mat(0x111827))); return g; })(),
    ],
  },
  {
    id: 'sickle',
    nameBn: 'ফসল কাটার কাস্তে',
    nameEn: 'Harvest sickle blade',
    funcBn: 'বাঁঝা কাস্তে ফসল কাটতে কষ্ট হয় — ধারালো রাখুন',
    funcEn: 'A dull blade strains the hand and bruises the crop — keep it sharp',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); const arc = mkMesh(new THREE.TorusGeometry(0.62, 0.075, 8, 24, Math.PI * 0.85), mat(0xe5e7eb)); arc.rotation.z = Math.PI * 0.08; g.add(arc); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.11, 0.13, 0.55, 8), mat(0x92400e))); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.TorusGeometry(0.2, 0.05, 8, 14), mat(0x24303c))); return g; })(),
    ],
  },
  {
    id: 'pumpHandle',
    nameBn: 'ক্ন্যাপস্যাক পাম্পের হাতল',
    nameEn: 'Knapsack pump handle',
    funcBn: 'পাম্পের হাতল নরম হলে চাপ পড়ে না — স্প্রে দুর্বল হয়',
    funcEn: 'A soft pump lever loses pressure and the spray comes out weak',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.85, 0.16, 0.16), mat(0x4ade80), 0, 0, 0)); g.add(mkMesh(new THREE.TorusGeometry(0.16, 0.045, 8, 14), mat(0x24303c), 0.5, 0, 0)); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 10), mat(0x0ea5e9))); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.ConeGeometry(0.2, 0.45, 10), mat(0xd1d5db))); return g; })(),
    ],
  },
  {
    id: 'seederWheel',
    nameBn: 'ড্রাম সিডারের চাকা',
    nameEn: 'Drum seeder wheel',
    funcBn: 'সিডারের চাকা আটকালে বীজ সমান পড়ে না — রোপণ অসমান হয়',
    funcEn: 'A jammed seeder wheel drops seed unevenly and the stand comes up patchy',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 16), mat(0xf59e0b))); g.children[0].rotation.z = Math.PI / 2; return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat(0x52525b), -0.5, 0, 0)); g.add(mkMesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat(0x52525b), 0.5, 0, 0)); g.add(mkMesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), mat(0x52525b), 0, 0, 0)); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), mat(0x16a34a))); return g; })(),
    ],
  },
  {
    id: 'rakeHead',
    nameBn: 'মোয়ারা / রেকের মাথা',
    nameEn: 'Rake head',
    funcBn: 'মোয়ারার দাঁত ভাঙলে খড়-নাড়া পরিষ্কার করা যায় না',
    funcEn: 'Broken rake teeth cannot clean stubble and straw from the field',
    buildPieces: () => [
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.BoxGeometry(0.85, 0.14, 0.14), mat(0x71717a))); for (let i = 0; i < 5; i++) { g.add(mkMesh(new THREE.ConeGeometry(0.055, 0.5, 6), mat(0xa1a1aa), -0.34 + i * 0.17, -0.3, 0)); } return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.CylinderGeometry(0.09, 0.1, 1.0, 8), mat(0x92400e))); return g; })(),
      (() => { const g = new THREE.Group(); g.add(mkMesh(new THREE.TorusGeometry(0.17, 0.05, 8, 14), mat(0x24303c))); return g; })(),
    ],
  },
];

// --- component -------------------------------------------------------------------
type Phase = 'menu' | 'playing' | 'over';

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

interface RoundState {
  index: number;
  feedback: null | { correct: boolean; text: string };
  timeLeft: number;
}

interface Engine {
  buildRound: (toolIndex: number) => void;
  clearRound: () => void;
  snapCorrect: () => void;
  shakePiece: (obj: THREE.Object3D) => void;
  reset: () => void;
}

interface FlyTween { obj: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; rotFrom: number; rotTo: number; t: number; dur: number }

export default function BrokenParts3D({ language, soundEnabled, readAloud, onBack, onImmersive, onUnlockAchievement, onShareResult, onRateGame }: Props) {
  const bn = language === 'bn';
  const t = (b: string, e: string): string => (bn ? b : e);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { state: arcade, recordGameResult } = useArcade();

  const [phase, setPhase] = useState<Phase>('menu');
  const [round, setRound] = useState<RoundState>({ index: 0, feedback: null, timeLeft: ROUND_SECONDS });
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const phaseRef = useRef(phase);
  const roundRef = useRef(round);
  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const recordedRef = useRef(false);
  const answeredRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  const engineRef = useRef<Engine | null>(null);
  const onTapRef = useRef<(obj: THREE.Object3D) => void>(() => {});
  phaseRef.current = phase;
  roundRef.current = round;
  soundRef.current = soundEnabled;

  useEffect(() => { onImmersive(phase === 'playing'); }, [phase, onImmersive]);

  useEffect(() => {
    if (!readAloud) return;
    if (phase === 'playing' && !round.feedback) {
      const currentTool = TOOLS[round.index];
      speakDevice(bn ? `${currentTool.nameBn}. ${currentTool.funcBn}` : `${currentTool.nameEn}. ${currentTool.funcEn}`, bn ? 'bn-BD' : 'en-US');
    } else if (phase === 'playing' && round.feedback) {
      speakDevice(round.feedback.text, bn ? 'bn-BD' : 'en-US');
    } else if (phase === 'over') {
      speakDevice(t('যন্ত্রাংশ নিয়মিত পরীক্ষা করুন। ত্রুটিপূর্ণ অংশ দ্রুত মেরামত বা বদলালে কাজের নিরাপত্তা ও স্প্রের মান বজায় থাকে।', 'Inspect farm equipment regularly. Repairing or replacing faulty parts protects operator safety and application quality.'), bn ? 'bn-BD' : 'en-US');
    }
  }, [readAloud, phase, round.index, round.feedback, bn]);

  // --- three.js scene --------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = createGameRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1c1917);
    scene.fog = new THREE.Fog(0x1c1917, 24, 44);
    addFieldLights(scene);
    const spot = new THREE.PointLight(0xffe8b0, 60, 30);
    spot.position.set(0, 9, 3);
    scene.add(spot);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
    let orbitAngle = 0.6;
    let radiusCam = 11.5;
    let camHeight = 6.2;
    const applyCamera = () => {
      camera.position.set(Math.sin(orbitAngle) * radiusCam, camHeight, Math.cos(orbitAngle) * radiusCam);
      camera.lookAt(0, 1.4, 0);
    };
    applyCamera();

    // workbench
    const bench = new THREE.Group();
    const top = mkMesh(new THREE.BoxGeometry(9, 0.35, 6), mat(0x5c4033), 0, 0.9, 0);
    bench.add(top);
    for (const [lx, lz] of [[-3.9, -2.4], [3.9, -2.4], [-3.9, 2.4], [3.9, 2.4]] as const) {
      bench.add(mkMesh(new THREE.BoxGeometry(0.4, 0.9, 0.4), mat(0x3f3226), lx, 0.45, lz));
    }
    scene.add(bench);
    const floor = mkMesh(new THREE.CircleGeometry(16, 40), mat(0x292524));
    floor.position.y = -0.01;
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // round state containers
    const ghostGroup = new THREE.Group();
    const floatGroup = new THREE.Group();
    scene.add(ghostGroup, floatGroup);
    let floaters: THREE.Group[] = [];
    let flyTweens: FlyTween[] = [];
    const shakeState = new Map<THREE.Object3D, { baseX: number; until: number }>();

    const makeGhost = (tool: ToolDef) => {
      ghostGroup.clear();
      ghostGroup.position.set(0, 2.6, 0);
      const pieces = tool.buildPieces();
      pieces.forEach((piece) => {
        piece.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry && m.material) {
            const src = m.material as THREE.MeshLambertMaterial;
            m.material = src.clone();
            (m.material as THREE.MeshLambertMaterial).transparent = true;
            (m.material as THREE.MeshLambertMaterial).opacity = 0.18;
            (m.material as THREE.MeshLambertMaterial).depthWrite = false;
          }
        });
        ghostGroup.add(piece);
      });
    };

    const buildRound = (toolIndex: number) => {
      clearRound();
      const tool = TOOLS[toolIndex];
      makeGhost(tool);
      floatGroup.rotation.y = 0;

      // correct piece (its own build → own materials)
      const correctPiece = tool.buildPieces()[0];
      correctPiece.userData.pieceId = 'correct';
      // decoys: first piece of the next three tools
      const decoys: THREE.Group[] = [];
      for (let k = 1; k <= 3; k++) {
        const other = TOOLS[(toolIndex + k) % TOOLS.length];
        const piece = other.buildPieces()[0];
        piece.userData.pieceId = 'decoy';
        decoys.push(piece);
      }
      const all = [correctPiece, ...decoys];
      all.forEach((piece, i) => {
        const a = (i / all.length) * Math.PI * 2 + 0.35;
        const x = Math.cos(a) * FLOAT_RADIUS;
        const z = Math.sin(a) * FLOAT_RADIUS;
        const y = 2.2 + (i % 2) * 0.8;
        piece.position.set(x, y, z);
        piece.rotation.y = Math.random() * Math.PI * 2;
        piece.userData.baseY = y;
        piece.userData.spin = 0.35 + Math.random() * 0.4;
        floatGroup.add(piece);
        floaters.push(piece);
      });
    };

    const clearRound = () => {
      flyTweens = [];
      shakeState.clear();
      while (floatGroup.children.length) floatGroup.remove(floatGroup.children[0]);
      floaters = [];
      ghostGroup.clear();
    };

    const snapCorrect = () => {
      const piece = floaters.find((p) => p.userData.pieceId === 'correct');
      if (!piece) return;
      const from = piece.position.clone();
      const to = ghostGroup.position.clone().add(new THREE.Vector3(0, 0, 0));
      flyTweens.push({ obj: piece, from, to, rotFrom: piece.rotation.y, rotTo: 0, t: 0, dur: 0.9 });
    };

    const shakePiece = (obj: THREE.Object3D) => {
      shakeState.set(obj, { baseX: obj.position.x, until: clock.elapsedTime + 0.55 });
    };

    const reset = () => {
      clearRound();
    };
    engineRef.current = { buildRound, clearRound, snapCorrect, shakePiece, reset };

    // --- interaction -------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const drag = newDragState();

    const onPointerDown = (e: PointerEvent) => {
      drag.dragging = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.moved = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag.dragging) return;
      const dx = e.clientX - drag.lastX;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.moved += Math.abs(dx);
      if (drag.moved > 4) orbitAngle += dx * 0.006;
      applyCamera();
    };
    const onPointerUp = (e: PointerEvent) => {
      const wasTap = drag.moved < 8;
      drag.dragging = false;
      if (!wasTap || phaseRef.current !== 'playing' || roundRef.current.feedback || answeredRef.current) return;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(floaters, true);
      if (hits.length) {
        // walk up to the floating root group
        let node: THREE.Object3D | null = hits[0].object;
        while (node && node.parent !== floatGroup) node = node.parent;
        if (node) onTapRef.current(node);
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', () => { drag.dragging = false; });

    // --- loop ------------------------------------------------------------------------
    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      const now = clock.elapsedTime;
      if (!drag.dragging && phaseRef.current !== 'playing') orbitAngle += dt * 0.12;
      applyCamera();

      ghostGroup.rotation.y += dt * 0.3;
      // floatGroup stays static so a snapped piece lines up with the ghost centre
      floaters.forEach((p) => {
        if (p.userData.flying) return;
        p.rotation.y += dt * (p.userData.spin ?? 0.4);
        const baseY = p.userData.baseY as number;
        p.position.y = baseY + Math.sin(now * 2 + baseY * 3) * 0.12;
        const shake = shakeState.get(p);
        if (shake) {
          if (now > shake.until) shakeState.delete(p);
          else p.position.x = shake.baseX + Math.sin(now * 42) * 0.08;
        }
      });

      // fly-in tweens
      for (const tw of flyTweens) {
        tw.t += dt;
        const k = Math.min(1, tw.t / tw.dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // easeInOut
        tw.obj.position.lerpVectors(tw.from, tw.to, e);
        tw.obj.rotation.y = tw.rotFrom + (tw.rotTo - tw.rotFrom) * e;
        tw.obj.userData.flying = true;
        if (k >= 1) {
          tw.obj.userData.flying = false;
          tw.obj.visible = false;
        }
      }
      flyTweens = flyTweens.filter((tw) => tw.t < tw.dur);

      renderer.render(scene, camera);
    };
    tick();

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

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      engineRef.current = null;
      disposeTree(scene);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- round flow (React side) --------------------------------------------------------
  const advanceRound = (delay: number) => {
    window.setTimeout(() => {
      const cur = roundRef.current.index + 1;
      if (cur >= TOOLS.length) endGame();
      else {
        setRound({ index: cur, feedback: null, timeLeft: ROUND_SECONDS });
        answeredRef.current = false;
        engineRef.current?.buildRound(cur);
      }
    }, delay);
  };

  const endGame = () => {
    if (!recordedRef.current) {
      recordedRef.current = true;
      const unlocked = recordGameResult('patch3d', scoreRef.current);
      unlocked.forEach(onUnlockAchievement);
    }
    playSound('complete', soundEnabled);
    engineRef.current?.clearRound();
    setPhase('over');
  };

  const onTap = (piece: THREE.Object3D) => {
    const cur = roundRef.current;
    if (phaseRef.current !== 'playing' || cur.feedback || answeredRef.current) return;
    answeredRef.current = true;
    const tool = TOOLS[cur.index];
    const correct = piece.userData.pieceId === 'correct';
    if (correct) {
      const gained = 20 + Math.max(0, Math.round(cur.timeLeft));
      playSound('success', soundEnabled);
      engineRef.current?.snapCorrect();
      scoreRef.current += gained;
      correctRef.current += 1;
      setScore(scoreRef.current);
      setCorrectCount(correctRef.current);
      setRound({ ...cur, feedback: { correct: true, text: `${t('যুত!', 'Snapped in!')} +${toBn(gained, bn)} — ${bn ? tool.funcBn : tool.funcEn}` } });
    } else {
      playSound('error', soundEnabled);
      engineRef.current?.shakePiece(piece);
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      setScore(scoreRef.current);
      setRound({ ...cur, feedback: { correct: false, text: t('ভুল অংশ — ছায়ার আকারের সঙ্গে মিলিয়ে দেখুন।', 'Wrong piece — compare its shape with the ghost outline.') } });
      // let them try again after the shake
      window.setTimeout(() => { answeredRef.current = false; setRound((r) => (r.index === cur.index ? { ...r, feedback: null } : r)); }, 1200);
      return;
    }
    advanceRound(1900);
  };
  onTapRef.current = onTap;

  // --- timer -----------------------------------------------------------------------------
  useEffect(() => {
    if (phase !== 'playing') return;
    const iv = window.setInterval(() => {
      const cur = roundRef.current;
      if (cur.feedback || answeredRef.current) return;
      const next = cur.timeLeft - 0.1;
      if (next <= 0) {
        answeredRef.current = true;
        playSound('error', soundRef.current);
        scoreRef.current = Math.max(0, scoreRef.current - 5);
        setScore(scoreRef.current);
        setRound({ ...cur, timeLeft: 0, feedback: { correct: false, text: t('সময় শেষ! পরের অংশে যান।', 'Time up! Moving on.') } });
        advanceRound(1600);
      } else {
        setRound({ ...cur, timeLeft: next });
      }
    }, 100);
    return () => window.clearInterval(iv);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, bn]);

  // --- actions ----------------------------------------------------------------------------
  const startGame = () => {
    playSound('click', soundEnabled);
    recordedRef.current = false;
    scoreRef.current = 0;
    correctRef.current = 0;
    answeredRef.current = false;
    setScore(0);
    setCorrectCount(0);
    setRound({ index: 0, feedback: null, timeLeft: ROUND_SECONDS });
    engineRef.current?.buildRound(0);
    setPhase('playing');
  };

  const best = arcade.bestScores['patch3d'] ?? 0;
  const tool = TOOLS[round.index];

  return (
    <div className={`relative mx-auto ${phase === 'playing' ? 'h-[100dvh]' : 'h-[calc(100svh-17rem)] min-h-[24rem] max-h-[52rem]'} w-full overflow-hidden bg-[#1c1917]`} role="application" aria-label={t('ভাঙা অংশ মেলান ৩ডি', 'Broken Parts Match 3D')}>
      <button type="button" onClick={onBack} aria-label={t('সব গেমে ফিরে যান', 'Back to all games')} title={t('সব গেমে ফিরে যান', 'Back to all games')} className="absolute left-3 top-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-300/30 bg-green-950/90 text-yellow-200 shadow-xl backdrop-blur transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"><ArrowLeft className="h-5 w-5" /></button>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 pl-14 pr-3 py-2.5 sm:pl-16 sm:pr-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-yellow-400/25 bg-stone-950/80 px-3.5 py-2 shadow-lg backdrop-blur">
          <Puzzle className="h-4 w-4 text-yellow-300" />
          <span className="text-xs font-black text-white/80">{toBn(round.index + 1, bn)}/{toBn(TOOLS.length, bn)}</span>
          <span className="mx-1 h-4 w-px bg-white/15" />
          <span className="text-lg font-black leading-none text-white">{toBn(score, bn)}</span>
          <span className="text-xs font-bold text-white/55">{t('পয়েন্ট', 'pts')}</span>
        </div>
        <div className="pointer-events-auto rounded-2xl border border-yellow-400/25 bg-stone-950/80 px-3.5 py-2 text-xs font-black text-yellow-200 shadow-lg backdrop-blur">
          <Trophy className="mr-1 inline h-3.5 w-3.5" />
          {t('সেরা', 'Best')} {toBn(Math.max(best, score), bn)}
        </div>
      </div>

      {/* target card */}
      {phase === 'playing' && (
        <div className="absolute inset-x-0 bottom-0 z-10 px-3 pb-4 sm:px-5">
          <motion.div
            key={round.index}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mx-auto max-w-2xl rounded-3xl border p-4 shadow-2xl backdrop-blur sm:p-5 ${round.feedback ? (round.feedback.correct ? 'border-emerald-300/60 bg-emerald-950/90' : 'border-red-400/50 bg-red-950/85') : 'border-yellow-400/30 bg-stone-950/90'}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-yellow-300">{t('অংশ', 'Part')} {toBn(round.index + 1, bn)}/{toBn(TOOLS.length, bn)}</p>
              {!round.feedback && (
                <div className="flex items-center gap-2">
                  <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-yellow-300 transition-[width] duration-100" style={{ width: `${(round.timeLeft / ROUND_SECONDS) * 100}%` }} />
                  </div>
                  <span className="text-xs font-black text-white/60">{toBn(Math.ceil(round.timeLeft), bn)}{bn ? ' সে' : 's'}</span>
                </div>
              )}
            </div>
            <p className="mt-2 text-sm font-black leading-6 text-white sm:text-base">{t('ছায়াটির ভাঙা অংশ খুঁজুন:', 'Find the broken piece for:')} <span className="text-yellow-300">{bn ? tool.nameBn : tool.nameEn}</span></p>
            <p className="mt-1 text-xs font-bold text-white/60">{t('ভাসমান অংশে ট্যাপ করুন · আঙুল টেনে ঘুরিয়ে দেখুন', 'Tap a floating piece · drag to look around')}</p>
            <AnimatePresence>
              {round.feedback && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`mt-3 overflow-hidden text-xs font-bold leading-5 ${round.feedback.correct ? 'text-emerald-200' : 'text-red-200'}`}
                >
                  {round.feedback.text}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}

      {/* menu / summary */}
      <AnimatePresence>
        {phase !== 'playing' && (
          <motion.div
            key={phase}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-stone-950/85 p-5 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-[2rem] border border-yellow-400/30 bg-gradient-to-br from-stone-900 to-stone-950 p-6 text-center shadow-2xl sm:p-8">
              {phase === 'menu' ? (
                <>
                  <p className="text-4xl" aria-hidden>🧩🔧</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('ভাঙা অংশ মেলান ৩ডি', 'Broken Parts Match 3D')}</h2>
                  <p className="mt-3 text-sm leading-6 text-white/70">
                    {t(
                      'কর্মশালায় যন্ত্রের ছায়া দাঁড়িয়ে আছে — চারদিকে ভাসছে ভাঙা অংশ। যেটি ছায়ার যন্ত্রের অংশ, সেটি ট্যাপ করে জোড়া লাগান। ভুল অংশে -৫, সঠিকে +২০ ও সময় বোনাস।',
                      'A ghost outline of a farm tool waits on the bench while broken pieces float around. Tap the one that belongs to it to snap it in. Wrong piece −5, correct +20 and a time bonus.',
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={startGame}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 text-base font-black text-green-950 shadow-lg transition hover:bg-yellow-300 active:scale-95"
                  >
                    <RotateCcw className="h-5 w-5" /> {t('খেলা শুরু করুন', 'Start playing')}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-4xl" aria-hidden>🛠️</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('কর্মশালা শেষ!', 'Workshop complete!')}</h2>
                  <p className="mt-4 text-4xl font-black text-yellow-300">{toBn(score, bn)}</p>
                  <p className="text-xs font-bold text-white/60">
                    {t('জোড়া', 'Snapped')} {toBn(correctCount, bn)}/{toBn(TOOLS.length, bn)} · {t('সেরা', 'Best')} {toBn(Math.max(best, score), bn)}
                  </p>
                  <p className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-100">
                    {t(
                      'শিক্ষা: যন্ত্রাংশ চিনতে পারা মাঠে সমস্যা শনাক্ত করার মতোই দক্ষতা — অংশ ভাঙলে কাজ থেমে যায়, আগে পরীক্ষা করুন।',
                      'Lesson: recognising tool parts is the same skill as spotting field problems — when a part breaks, work stops, so inspect first.',
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={startGame}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 text-base font-black text-green-950 shadow-lg transition hover:bg-yellow-300 active:scale-95"
                  >
                    <RotateCcw className="h-5 w-5" /> {t('আবার খেলুন', 'Play again')}
                  </button>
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
