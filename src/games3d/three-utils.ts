/**
 * src/games3d/three-utils.ts — shared helpers for the three 3D mini-games
 * (Field Snake 3D, Disease Triangle 3D, Broken Parts 3D).
 *
 * Everything is vanilla three.js mounted inside a React canvas so the games
 * stay lazy-loaded chunks; no react-three-fiber dependency is needed.
 */
import * as THREE from 'three';

// --- Bengali numerals for HUD numbers -------------------------------------
const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBn(value: number | string, bn: boolean): string {
  const s = String(value);
  if (!bn) return s;
  return s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

// --- renderer / cleanup ----------------------------------------------------

export function createGameRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

export function disposeTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

// --- lighting ---------------------------------------------------------------

export function addFieldLights(scene: THREE.Scene): void {
  const hemi = new THREE.HemisphereLight(0xe8fff0, 0x1c3a1c, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3c4, 1.5);
  sun.position.set(14, 24, 10);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xa5d8ff, 0.4);
  fill.position.set(-10, 12, -14);
  scene.add(fill);
}

// --- text sprite (works for Bengali via the browser's own fonts) -------------

export function makeTextSprite(
  text: string,
  opts: { color?: string; bg?: string; size?: number } = {},
): THREE.Sprite {
  const size = opts.size ?? 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext('2d')!;
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    const r = 18;
    const w = canvas.width - 8;
    const h = canvas.height - 8;
    ctx.beginPath();
    ctx.roundRect(4, 4, w, h, r);
    ctx.fill();
  }
  ctx.font = `700 ${Math.round(size / 4.2)}px "Noto Sans Bengali", "Hind Siliguri", "SolaimanLipi", sans-serif`;
  ctx.fillStyle = opts.color ?? '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 24);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.6, 1.3, 1);
  return sprite;
}

// --- minimal pointer interaction helpers ------------------------------------

export interface DragState {
  dragging: boolean;
  lastX: number;
  lastY: number;
  moved: number;
}

export function newDragState(): DragState {
  return { dragging: false, lastX: 0, lastY: 0, moved: 0 };
}

/** Update drag bookkeeping on pointerdown/pointermove. */
export function dragUpdate(state: DragState, event: PointerEvent): void {
  if (state.dragging) {
    state.moved += Math.abs(event.clientX - state.lastX) + Math.abs(event.clientY - state.lastY);
    state.lastX = event.clientX;
    state.lastY = event.clientY;
  } else {
    state.dragging = true;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.moved = 0;
  }
}
