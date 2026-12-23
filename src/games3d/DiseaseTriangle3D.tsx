/**
 * src/games3d/DiseaseTriangle3D.tsx — "রোগের ত্রিভুজ ৩ডি" (Disease Triangle 3D)
 *
 * The classic plant-pathology teaching model, playable: a 3D triangle floats
 * over a mini field with its three vertices — হোস্ট (host), প্যাথোজেন
 * (pathogen) and পরিবেশ (environment). Each round shows a real field
 * scenario; the learner taps the ONE vertex that can be broken to stop the
 * disease. Break a vertex and the infection surface collapses; pick wrong
 * and feedback explains the right side.
 *
 * Drag rotates the triangle in 3D; taps raycast against the nodes.
 * During active rounds the parent App hides its header/footer (immersive).
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { ArrowLeft, RotateCcw, Share2, Star, Trophy, Triangle as TriangleIcon } from 'lucide-react';
import { playSound } from '../sound';
import { useArcade } from '../arcade/store';
import { addFieldLights, createGameRenderer, disposeTree, makeTextSprite, newDragState, toBn } from './three-utils';
import type { AppLanguage } from '../i18n';
import { speakDevice } from '../speech';

const ROUND_SECONDS = 20;

// --- scenario data -----------------------------------------------------------
type VertexId = 'host' | 'pathogen' | 'environment';

interface Scenario {
  bn: string;
  en: string;
  answer: VertexId;
  explainBn: string;
  explainEn: string;
}

const SCENARIOS: Scenario[] = [
  {
    bn: 'বীজবার থেকে ব্লাস্ট ছড়াচ্ছে — খেতে রোগাক্ত বীজ বপন করা হয়েছে।',
    en: 'Blast is spreading from the seed lot — infected seed was sown.',
    answer: 'host',
    explainBn: 'সুস্থ, প্রতিরোধী জাতের শোধন করা বীজ ব্যবহার করলে হোস্ট দিক ভাঙে।',
    explainEn: 'Use cleaned seed of a resistant variety — that breaks the host side.',
  },
  {
    bn: 'রাতে ঘন শিশির, দিনে মেঘলা — পাতা ভেজা থাকায় ব্লাস্ট দ্রুত বাড়ছে।',
    en: 'Heavy dew at night, cloudy days — wet leaves are fueling blast.',
    answer: 'environment',
    explainBn: 'পানি নিষ্কাশন ও ঘন রোপণ এড়ালে আর্দ্রতা কমে — পরিবেশ দিক ভাঙে।',
    explainEn: 'Drain excess water and avoid dense planting to cut humidity — that breaks the environment side.',
  },
  {
    bn: 'আগের মৌসুমের ফসলের অবশিষ্টে ছত্রাকের স্পোর জমে আছে।',
    en: 'Fungal spores are sitting in last season\u2019s crop residue.',
    answer: 'pathogen',
    explainBn: 'অবশিষ্ট সরিয়ে/কম্পোস্ট করলে স্পোরের উৎস কমে — প্যাথোজেন দিক ভাঙে।',
    explainEn: 'Remove or compost the residue to cut the inoculum — that breaks the pathogen side.',
  },
  {
    bn: 'একই জমিতে বছরের পর বছর একই রোগপ্রবণ জাত হচ্ছে।',
    en: 'The same susceptible variety is grown year after year.',
    answer: 'host',
    explainBn: 'ফসল পর্যায় ও রোগপ্রতিরোধী জাত বদলালে হোস্ট দিক ভাঙে।',
    explainEn: 'Rotate crops and switch to resistant varieties — that breaks the host side.',
  },
  {
    bn: 'ঘন রোপণে বাতাস চলাচল নেই, পাতা সবসময় আর্দ্র — শীথ ব্লাইট বাড়ছে।',
    en: 'Dense canopy blocks airflow; leaves stay wet — sheath blight is climbing.',
    answer: 'environment',
    explainBn: 'হালকা রোপণ ও সেচ নিয়ন্ত্রণে বাতাস চলাচল বাড়ে — পরিবেশ দিক ভাঙে।',
    explainEn: 'Wider spacing and controlled irrigation restore airflow — that breaks the environment side.',
  },
  {
    bn: 'নার্সারির পানিতে ব্যাকটেরিয়াল লিফ ব্লাইটের উৎস মিশে গেছে।',
    en: 'Bacterial leaf blight inoculum has mixed into the nursery water.',
    answer: 'pathogen',
    explainBn: 'পরিষ্কার পানি ও বীজ শোধনে রোগের উৎস কমে — প্যাথোজেন দিক ভাঙে।',
    explainEn: 'Clean water and seed treatment remove the source — that breaks the pathogen side.',
  },
  {
    bn: 'ফসল পর্যায় না মেনে একই খেতে টানা ধান হচ্ছে, মাটিতে স্পোর জমছে।',
    en: 'Continuous rice without rotation keeps building soil-borne spores.',
    answer: 'pathogen',
    explainBn: 'ডাল-সরিষার সঙ্গে পর্যায় দিলে মাটির স্পোর কমে — প্যাথোজেন দিক ভাঙে।',
    explainEn: 'Rotate with pulses/mustard to starve soil inoculum — that breaks the pathogen side.',
  },
  {
    bn: 'সেচ ব্যবস্থায় জমিতে অতিরিক্ত পানি জমে আছে, শিকড় দমবাট।',
    en: 'Standing water is waterlogging the field and stressing roots.',
    answer: 'environment',
    explainBn: 'নিষ্কাশন নালা ও সমন্বিত সেচে জমি সুস্থ থাকে — পরিবেশ দিক ভাঙে।',
    explainEn: 'Drainage channels and balanced irrigation keep roots healthy — that breaks the environment side.',
  },
];

const VERTEX_LABELS: Record<VertexId, { bn: string; en: string }> = {
  host: { bn: 'হোস্ট', en: 'Host' },
  pathogen: { bn: 'প্যাথোজেন', en: 'Pathogen' },
  environment: { bn: 'পরিবেশ', en: 'Environment' },
};

// --- component -----------------------------------------------------------------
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

interface TriangleEngine {
  setBroken: (id: VertexId) => void;
  reset: () => void;
}

export default function DiseaseTriangle3D({ language, soundEnabled, readAloud, onBack, onImmersive, onUnlockAchievement, onShareResult, onRateGame }: Props) {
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
  const answerLockRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  const engineRef = useRef<TriangleEngine | null>(null);
  const onAnswerRef = useRef<(id: VertexId) => void>(() => {});
  phaseRef.current = phase;
  roundRef.current = round;
  soundRef.current = soundEnabled;

  useEffect(() => { onImmersive(phase === 'playing'); }, [phase, onImmersive]);

  useEffect(() => {
    if (!readAloud) return;
    if (phase === 'playing' && !round.feedback) {
      const scenario = SCENARIOS[round.index];
      speakDevice(bn ? scenario.bn : scenario.en, bn ? 'bn-BD' : 'en-US');
    } else if (phase === 'playing' && round.feedback) {
      speakDevice(round.feedback.text, bn ? 'bn-BD' : 'en-US');
    } else if (phase === 'over') {
      speakDevice(t('মনে রাখুন: হোস্ট, প্যাথোজেন বা পরিবেশ—একটি দিক ভাঙলেই রোগের চক্র থামানো যায়।', 'Remember: break the host, pathogen, or environment side to interrupt the disease cycle.'), bn ? 'bn-BD' : 'en-US');
    }
  }, [readAloud, phase, round.index, round.feedback, bn]);

  // --- three.js scene (built once) ---------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = createGameRenderer(canvas);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x123524);
    scene.fog = new THREE.Fog(0x123524, 26, 46);
    addFieldLights(scene);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
    let orbitAngle = 0;
    let radiusCam = 14.6;
    let camHeight = 7.5;
    const applyCamera = () => {
      camera.position.set(Math.sin(orbitAngle) * radiusCam, camHeight, Math.cos(orbitAngle) * radiusCam);
      camera.lookAt(0, 0.8, 0);
    };
    applyCamera();

    // mini field floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 48),
      new THREE.MeshLambertMaterial({ color: 0x2b6b2f }),
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);
    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.8, 0.5, 40),
      new THREE.MeshLambertMaterial({ color: 0x6b4423 }),
    );
    mound.position.y = 0.25;
    scene.add(mound);

    // triangle assembly ---------------------------------------------------------
    const triangle = new THREE.Group();
    scene.add(triangle);

    interface DimmedEntry { mat: THREE.MeshLambertMaterial | THREE.SpriteMaterial; opacity: number; transparent: boolean; color: THREE.Color | null }
    const nodes = new Map<VertexId, { group: THREE.Group; hitbox: THREE.Mesh; baseY: number; broken: boolean; dimmed: DimmedEntry[] }>();
    const radius = 4.6;
    const vertexPos: Record<VertexId, THREE.Vector3> = {
      host: new THREE.Vector3(0, 1.4, -radius * 0.62),
      pathogen: new THREE.Vector3(-radius * 0.86, 1.0, radius * 0.5),
      environment: new THREE.Vector3(radius * 0.86, 1.0, radius * 0.5),
    };

    const buildHost = (): THREE.Group => {
      const g = new THREE.Group();
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.35, 20), new THREE.MeshLambertMaterial({ color: 0x4a2f17 }));
      soil.position.y = 0.05;
      g.add(soil);
      const leafMat = new THREE.MeshLambertMaterial({ color: 0x4ade80 });
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 6), leafMat);
        const a = (i / 6) * Math.PI * 2;
        leaf.position.set(Math.cos(a) * 0.34, 0.85, Math.sin(a) * 0.34);
        leaf.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55);
        g.add(leaf);
      }
      return g;
    };
    const buildPathogen = (): THREE.Group => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 0), new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x450a0a }));
      g.add(core);
      const spikeMat = new THREE.MeshLambertMaterial({ color: 0xf87171 });
      for (let i = 0; i < 8; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 5), spikeMat);
        const dir = new THREE.Vector3(Math.sin(i * 2.4), Math.cos(i * 1.7), Math.sin(i * 1.3 + 0.6)).normalize();
        spike.position.copy(dir.clone().multiplyScalar(0.85));
        spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        g.add(spike);
      }
      return g;
    };
    const buildEnvironment = (): THREE.Group => {
      const g = new THREE.Group();
      const cloudMat = new THREE.MeshLambertMaterial({ color: 0x93c5fd });
      const cloud = new THREE.Group();
      for (const [dx, dy, r] of [[-0.42, -0.05, 0.5], [0, 0.22, 0.62], [0.45, -0.02, 0.48]] as const) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), cloudMat);
        puff.position.set(dx, dy, 0);
        cloud.add(puff);
      }
      cloud.position.y = 0.55;
      g.add(cloud);
      const dropMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
      for (const [dx, dz] of [[-0.3, 0.15], [0.3, -0.1]] as const) {
        const drop = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 8), dropMat);
        drop.position.set(dx, -0.25, dz);
        drop.rotation.x = Math.PI;
        g.add(drop);
      }
      return g;
    };
    const builders: Record<VertexId, () => THREE.Group> = { host: buildHost, pathogen: buildPathogen, environment: buildEnvironment };
    const nodeTint: Record<VertexId, string> = { host: '#86efac', pathogen: '#fca5a5', environment: '#93c5fd' };

    (Object.keys(vertexPos) as VertexId[]).forEach((id) => {
      const group = new THREE.Group();
      group.add(builders[id]());
      const label = makeTextSprite(VERTEX_LABELS[id][bn ? 'bn' : 'en'], { color: nodeTint[id], bg: 'rgba(5,32,20,0.78)' });
      label.position.set(0, 1.75, 0);
      group.add(label);
      const hitbox = new THREE.Mesh(
        new THREE.SphereGeometry(1.35, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitbox.userData.vertexId = id;
      group.add(hitbox);
      group.position.copy(vertexPos[id]);
      triangle.add(group);
      nodes.set(id, { group, hitbox, baseY: vertexPos[id].y, broken: false, dimmed: [] });
    });

    // edges + infection surface
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
    const surfaceMat = new THREE.MeshBasicMaterial({
      color: 0xb91c1c,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    const surfaceGeo = new THREE.BufferGeometry();
    surfaceGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      vertexPos.host.x, vertexPos.host.y, vertexPos.host.z,
      vertexPos.pathogen.x, vertexPos.pathogen.y, vertexPos.pathogen.z,
      vertexPos.environment.x, vertexPos.environment.y, vertexPos.environment.z,
    ], 3));
    surfaceGeo.computeVertexNormals();
    const surface = new THREE.Mesh(surfaceGeo, surfaceMat);
    triangle.add(surface);
    const edges = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([
      vertexPos.host, vertexPos.pathogen, vertexPos.environment,
    ]), edgeMat);
    triangle.add(edges);

    let surfaceCollapsed = false;
    const setBroken = (id: VertexId) => {
      const node = nodes.get(id);
      if (!node) return;
      node.broken = true;
      const dimmed: DimmedEntry[] = [];
      node.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.Material | undefined;
        if (!mat || !('opacity' in mat)) return;
        const typed = mat as THREE.MeshLambertMaterial | THREE.SpriteMaterial;
        dimmed.push({
          mat: typed,
          opacity: typed.opacity,
          transparent: typed.transparent,
          color: typed instanceof THREE.MeshLambertMaterial ? typed.color.clone() : (typed instanceof THREE.SpriteMaterial ? typed.color.clone() : null),
        });
        typed.transparent = true;
        typed.opacity = 0.24;
        if (typed instanceof THREE.MeshLambertMaterial) typed.color = new THREE.Color(0x9ca3af);
      });
      node.dimmed = dimmed;
      surfaceCollapsed = true;
      surfaceMat.opacity = 0.05;
      surfaceMat.color = new THREE.Color(0x10b981);
      edgeMat.opacity = 0.3;
      edgeMat.color = new THREE.Color(0x34d399);
    };
    const resetVisuals = () => {
      surfaceCollapsed = false;
      surfaceMat.opacity = 0.3;
      surfaceMat.color = new THREE.Color(0xb91c1c);
      edgeMat.opacity = 0.95;
      edgeMat.color = new THREE.Color(0xfbbf24);
      nodes.forEach((node) => {
        node.broken = false;
        node.dimmed.forEach(({ mat, opacity, transparent, color }) => {
          mat.opacity = opacity;
          mat.transparent = transparent;
          if (color) mat.color.copy(color);
        });
        node.dimmed = [];
      });
    };
    engineRef.current = { setBroken, reset: resetVisuals };

    // --- interaction: drag = orbit, tap = raycast answer ------------------------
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
      if (!wasTap || phaseRef.current !== 'playing' || roundRef.current.feedback || answerLockRef.current) return;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(Array.from(nodes.values()).map((n) => n.hitbox), false);
      if (hits.length) {
        const id = hits[0].object.userData.vertexId as VertexId;
        onAnswerRef.current(id);
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', () => { drag.dragging = false; });

    // --- render loop --------------------------------------------------------------
    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.1);
      const now = clock.elapsedTime;
      if (!drag.dragging && phaseRef.current !== 'playing') triangle.rotation.y += dt * 0.22;
      let i = 0;
      nodes.forEach((node) => {
        node.group.position.y = node.baseY + Math.sin(now * 1.6 + i * 2.1) * 0.14;
        node.group.rotation.y += dt * (node.broken ? 0.05 : 0.3);
        i++;
      });
      const pulse = 1 + Math.sin(now * 3.2) * 0.025;
      surface.scale.setScalar(phaseRef.current === 'playing' && !surfaceCollapsed ? pulse : 1);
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

  // --- round engine (React side) -------------------------------------------------
  const advanceRound = (delay: number) => {
    window.setTimeout(() => {
      const cur = roundRef.current.index + 1;
      if (cur >= SCENARIOS.length) endGame();
      else {
        setRound({ index: cur, feedback: null, timeLeft: ROUND_SECONDS });
        answerLockRef.current = false;
      }
    }, delay);
  };

  const endGame = () => {
    if (!recordedRef.current) {
      recordedRef.current = true;
      const unlocked = recordGameResult('triangle3d', scoreRef.current);
      unlocked.forEach(onUnlockAchievement);
    }
    playSound('complete', soundEnabled);
    setPhase('over');
  };

  const onAnswer = (chosen: VertexId) => {
    const cur = roundRef.current;
    if (phaseRef.current !== 'playing' || cur.feedback || answerLockRef.current) return;
    answerLockRef.current = true;
    const sc = SCENARIOS[cur.index];
    const correct = sc.answer === chosen;
    if (correct) {
      const gained = 20 + Math.max(0, Math.round(cur.timeLeft));
      playSound('success', soundEnabled);
      engineRef.current?.setBroken(chosen);
      scoreRef.current += gained;
      correctRef.current += 1;
      setScore(scoreRef.current);
      setCorrectCount(correctRef.current);
      setRound({ ...cur, feedback: { correct: true, text: `${t('সঠিক!', 'Correct!')} +${toBn(gained, bn)} — ${bn ? sc.explainBn : sc.explainEn}` } });
    } else {
      playSound('error', soundEnabled);
      scoreRef.current = Math.max(0, scoreRef.current - 5);
      setScore(scoreRef.current);
      const rightLabel = VERTEX_LABELS[sc.answer][bn ? 'bn' : 'en'];
      setRound({ ...cur, feedback: { correct: false, text: `${t('ভুল।', 'Not quite.')} ${t('সঠিক:', 'Correct:')} ${rightLabel} — ${bn ? sc.explainBn : sc.explainEn}` } });
    }
    advanceRound(2400);
  };
  onAnswerRef.current = onAnswer;

  // --- timer --------------------------------------------------------------------
  useEffect(() => {
    if (phase !== 'playing') return;
    const iv = window.setInterval(() => {
      const cur = roundRef.current;
      if (cur.feedback || answerLockRef.current) return;
      const next = cur.timeLeft - 0.1;
      if (next <= 0) {
        answerLockRef.current = true;
        playSound('error', soundRef.current);
        scoreRef.current = Math.max(0, scoreRef.current - 5);
        setScore(scoreRef.current);
        const sc = SCENARIOS[cur.index];
        const rightLabel = VERTEX_LABELS[sc.answer][bn ? 'bn' : 'en'];
        setRound({ ...cur, timeLeft: 0, feedback: { correct: false, text: `${t('সময় শেষ!', 'Time up!')} ${t('সঠিক:', 'Correct:')} ${rightLabel} — ${bn ? sc.explainBn : sc.explainEn}` } });
        advanceRound(2400);
      } else {
        setRound({ ...cur, timeLeft: next });
      }
    }, 100);
    return () => window.clearInterval(iv);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, bn]);

  // --- actions -------------------------------------------------------------------
  const startGame = () => {
    playSound('click', soundEnabled);
    recordedRef.current = false;
    scoreRef.current = 0;
    correctRef.current = 0;
    answerLockRef.current = false;
    setScore(0);
    setCorrectCount(0);
    setRound({ index: 0, feedback: null, timeLeft: ROUND_SECONDS });
    engineRef.current?.reset();
    setPhase('playing');
  };

  const best = arcade.bestScores['triangle3d'] ?? 0;
  const sc = SCENARIOS[round.index];

  return (
    <div className={`relative mx-auto ${phase === 'playing' ? 'h-[100dvh]' : 'h-[calc(100svh-17rem)] min-h-[24rem] max-h-[52rem]'} w-full overflow-hidden bg-[#123524]`} role="application" aria-label={t('রোগের ত্রিভুজ ৩ডি', 'Disease Triangle 3D')}>
      <button type="button" onClick={onBack} aria-label={t('সব গেমে ফিরে যান', 'Back to all games')} title={t('সব গেমে ফিরে যান', 'Back to all games')} className="absolute left-3 top-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-yellow-300/30 bg-green-950/90 text-yellow-200 shadow-xl backdrop-blur transition hover:bg-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"><ArrowLeft className="h-5 w-5" /></button>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 pl-14 pr-3 py-2.5 sm:pl-16 sm:pr-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-yellow-400/25 bg-green-950/80 px-3.5 py-2 shadow-lg backdrop-blur">
          <TriangleIcon className="h-4 w-4 text-yellow-300" />
          <span className="text-xs font-black text-white/80">{toBn(round.index + 1, bn)}/{toBn(SCENARIOS.length, bn)}</span>
          <span className="mx-1 h-4 w-px bg-white/15" />
          <span className="text-lg font-black leading-none text-white">{toBn(score, bn)}</span>
          <span className="text-xs font-bold text-white/55">{t('পয়েন্ট', 'pts')}</span>
        </div>
        <div className="pointer-events-auto rounded-2xl border border-yellow-400/25 bg-green-950/80 px-3.5 py-2 text-xs font-black text-yellow-200 shadow-lg backdrop-blur">
          <Trophy className="mr-1 inline h-3.5 w-3.5" />
          {t('সেরা', 'Best')} {toBn(Math.max(best, score), bn)}
        </div>
      </div>

      {/* scenario card */}
      {phase === 'playing' && (
        <div className="absolute inset-x-0 bottom-0 z-10 px-3 pb-4 sm:px-5">
          <motion.div
            key={round.index}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mx-auto max-w-2xl rounded-3xl border p-4 shadow-2xl backdrop-blur sm:p-5 ${round.feedback ? (round.feedback.correct ? 'border-emerald-300/60 bg-emerald-950/90' : 'border-red-400/50 bg-red-950/85') : 'border-yellow-400/30 bg-green-950/90'}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-yellow-300">{t('দৃশ্যকল্প', 'Scenario')} {toBn(round.index + 1, bn)}/{toBn(SCENARIOS.length, bn)}</p>
              {!round.feedback && (
                <div className="flex items-center gap-2">
                  <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-yellow-300 transition-[width] duration-100" style={{ width: `${(round.timeLeft / ROUND_SECONDS) * 100}%` }} />
                  </div>
                  <span className="text-xs font-black text-white/60">{toBn(Math.ceil(round.timeLeft), bn)}{bn ? ' সে' : 's'}</span>
                </div>
              )}
            </div>
            <p className="mt-2 text-sm font-bold leading-6 text-white sm:text-base">{bn ? sc.bn : sc.en}</p>
            <p className="mt-1 text-xs font-bold text-yellow-200/85">{t('কোন দিকটি ভেঙে রোগ থামাবেন? নোডে ট্যাপ করুন —', 'Which side would you break to stop it? Tap a node —')}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(Object.keys(VERTEX_LABELS) as VertexId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  disabled={!!round.feedback}
                  onClick={() => { playSound('click', soundEnabled); onAnswer(id); }}
                  className={`rounded-xl border px-2 py-2.5 text-xs font-black transition disabled:opacity-50 sm:text-sm ${
                    round.feedback && sc.answer === id
                      ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100'
                      : round.feedback && id !== sc.answer
                        ? 'border-white/10 bg-white/5 text-white/45'
                        : 'border-yellow-400/30 bg-yellow-400/10 text-yellow-100 hover:bg-yellow-400/20 active:scale-95'
                  }`}
                >
                  {VERTEX_LABELS[id][bn ? 'bn' : 'en']}
                </button>
              ))}
            </div>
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
            className="absolute inset-0 z-20 flex items-center justify-center bg-green-950/80 p-5 backdrop-blur-sm"
          >
            <div className="w-full max-w-md rounded-[2rem] border border-yellow-400/30 bg-gradient-to-br from-green-900 to-green-950 p-6 text-center shadow-2xl sm:p-8">
              {phase === 'menu' ? (
                <>
                  <p className="text-4xl" aria-hidden>🔺🌱</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('রোগের ত্রিভুজ ৩ডি', 'Disease Triangle 3D')}</h2>
                  <p className="mt-3 text-sm leading-6 text-white/70">
                    {t(
                      'রোগ হয় কেবল তখনই, যখন হোস্ট + প্যাথোজেন + পরিবেশ — তিনটিই একসাথে থাকে। প্রতিটি দৃশ্যকল্পে ত্রিভুজের একটি দিক ভাঙুন, রোগ থামবে। আঙুল টেনে ৩ডি ত্রিভুজ ঘোরান।',
                      'Disease needs host + pathogen + environment all at once. In each scenario, break ONE side of the triangle and the disease stops. Drag to spin the 3D triangle.',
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
                  <p className="text-4xl" aria-hidden>🎓</p>
                  <h2 className="mt-2 text-2xl font-black text-white">{t('অনুশীলন শেষ!', 'Round complete!')}</h2>
                  <p className="mt-4 text-4xl font-black text-yellow-300">{toBn(score, bn)}</p>
                  <p className="text-xs font-bold text-white/60">
                    {t('সঠিক', 'Correct')} {toBn(correctCount, bn)}/{toBn(SCENARIOS.length, bn)} · {t('সেরা', 'Best')} {toBn(Math.max(best, score), bn)}
                  </p>
                  <p className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs leading-5 text-emerald-100">
                    {t(
                      'মনে রাখুন: হোস্ট, প্যাথোজেন বা পরিবেশ — একটি দিক ভাঙলেই রোগ ছড়াতে পারে না। এটাই টেকসই বালাই ব্যবস্থাপনার ভিত্তি।',
                      'Remember: break any one of host, pathogen, or environment and disease cannot develop — the basis of sustainable IPM.',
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
