import * as THREE from 'three';
import { blob, cone } from '../../lib/sculpt';
import type { Vec3 } from '../../lib/types';
import { C, type Kit } from './kit';

const V3 = THREE.Vector3;

/** Floor with a rangoli drawn on a canvas. */
export function buildFloor(kit: Kit, scene: THREE.Scene) {
  const size = 1024, mid = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d')!;
  const fade = g.createRadialGradient(mid, mid, 60, mid, mid, mid);
  fade.addColorStop(0, '#c9a57c'); fade.addColorStop(0.55, '#8a5f55'); fade.addColorStop(1, '#2a0f22');
  g.fillStyle = fade;
  g.fillRect(0, 0, size, size);
  const ring = (r: number, color: string, width: number) => {
    g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.arc(mid, mid, r, 0, Math.PI * 2); g.stroke();
  };
  const petals = (n: number, r0: number, r1: number, color: string) => {
    for (let i = 0; i < n; i++) {
      g.save();
      g.translate(mid, mid);
      g.rotate((i / n) * Math.PI * 2);
      const w = (Math.PI * r0) / n;
      g.beginPath();
      g.moveTo(0, r0);
      g.quadraticCurveTo(w * 1.7, (r0 + r1) / 2, 0, r1);
      g.quadraticCurveTo(-w * 1.7, (r0 + r1) / 2, 0, r0);
      g.fillStyle = color; g.fill();
      g.strokeStyle = '#fff4dc'; g.lineWidth = 3; g.stroke();
      g.restore();
    }
  };
  petals(24, 215, 300, '#a32638');
  petals(36, 305, 350, '#d9771f');
  ring(212, '#fff4dc', 6); ring(358, '#fff4dc', 4); ring(372, '#e0a22e', 9);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    g.fillStyle = i % 2 ? '#fff4dc' : '#e0a22e';
    g.beginPath(); g.arc(mid + Math.cos(a) * 392, mid + Math.sin(a) * 392, 6, 0, Math.PI * 2); g.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 72), new THREE.MeshToonMaterial({ map, gradientMap: kit.ramp }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
}

/** A cupped, pointed petal shading from pale at the base to deep pink at the tip. */
function petalGeometry(len: number, width: number, lift: number) {
  const nu = 12, nv = 16, pos: number[] = [], col: number[] = [], idx: number[] = [];
  const base = new THREE.Color(0xffdbe0), tip = new THREE.Color(0xe34f7d), c = new THREE.Color();
  for (let j = 0; j <= nv; j++) {
    const v = j / nv;
    const half = (width / 2) * Math.pow(Math.sin(Math.PI * Math.min(v * 0.88 + 0.06, 1)), 0.75) * (v > 0.75 ? (1 - v) * 4 : 1);
    for (let i = 0; i <= nu; i++) {
      const u = (i / nu) * 2 - 1;
      pos.push(u * half, lift * v * v + 0.11 * u * u * Math.sin(Math.PI * v), v * len);
      c.lerpColors(base, tip, Math.pow(v, 1.4));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + nu + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** A ring of lotus petals with their edges inked. */
function lotusRing(kit: Kit, parent: THREE.Object3D, n: number, radius: number, y: number, offset: number,
                   len: number, width: number, lift: number, tilt = 0) {
  const geo = petalGeometry(len, width, lift);
  const mat = new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide, gradientMap: kit.ramp });
  const p = geo.attributes.position!;
  const rim: THREE.Vector3[] = [];
  for (let j = 0; j <= 16; j++) rim.push(new V3().fromBufferAttribute(p, j * 13));
  for (let j = 15; j >= 0; j--) rim.push(new V3().fromBufferAttribute(p, j * 13 + 12));
  const edge = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 64, 0.011, 5, true);
  const ink = new THREE.MeshBasicMaterial({ color: 0x8a1f45 });
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.rotation.y = ((i + offset) / n) * Math.PI * 2;
    parent.add(g);
    const m = new THREE.Mesh(geo, mat);
    m.add(new THREE.Mesh(edge, ink));
    m.position.set(0, y, radius);
    m.rotation.x = tilt;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
}

/** Lotus throne and the small lotus under his right foot. */
export function buildThrone(kit: Kit, god: THREE.Object3D) {
  const { part, sphere, beadsOn } = kit;
  const profile = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  part(profile([[0, 0], [1.66, 0], [1.68, 0.1], [1.58, 0.14], [1.56, 0.24], [1.62, 0.28], [0, 0.28]]), C.DHOTI_D, { outline: 1.012 });
  part(profile([[0, 0.26], [1.3, 0.26], [1.18, 0.4], [1.02, 0.6], [1.14, 0.86], [1.18, 0.96], [0, 0.96]]), 0x8d2a3c, { outline: 1.012 });
  part(profile([[0, 0.94], [1.06, 0.94], [1.12, 1.02], [1.04, 1.1], [0, 1.12]]), C.RED, { outline: 1.015 });
  const circle = (r: number, y: number) => new THREE.CatmullRomCurve3(
    Array.from({ length: 32 }, (_, i) => new V3(Math.cos((i / 32) * Math.PI * 2) * r, y, Math.sin((i / 32) * Math.PI * 2) * r)), true);
  beadsOn(circle(1.66, 0.12), 90, 0.042, [C.GOLD]);
  beadsOn(circle(1.1, 1.09), 64, 0.038, [C.GOLD_L]);
  lotusRing(kit, god, 18, 1.12, 0.34, 0, 0.72, 0.46, 0.1, 0.06);   // lower petals, opening out
  lotusRing(kit, god, 18, 0.98, 0.58, 0.5, 0.56, 0.4, 0.34, -0.12);
  lotusRing(kit, god, 20, 0.95, 0.84, 0, 0.36, 0.3, 0.22, -0.2);

  const rest = new THREE.Group();
  rest.position.set(-0.95, 0, 2.06);
  god.add(rest);
  lotusRing(kit, rest, 12, 0.08, 0.03, 0, 0.44, 0.27, 0.07);
  lotusRing(kit, rest, 9, 0.04, 0.06, 0.5, 0.3, 0.22, 0.11);
  part(sphere(0.2, 24), C.MARIGOLD2, { parent: rest, pos: [0, 0.07, 0], scale: [1.1, 0.35, 1.5], outline: 1.05 });
}

/** Prabhavali: the arch of flames behind him. Returns the part that turns. */
export function buildHalo(kit: Kit, god: THREE.Object3D) {
  const { part, sphere, slab, leafShape, beadsOn } = kit;
  const halo = new THREE.Group();
  halo.position.set(0, 3.55, -0.98);
  god.add(halo);
  const disc = (r: number, color: number, z: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 72), new THREE.MeshBasicMaterial({ color }));
    m.position.z = z;
    halo.add(m);
  };
  disc(1.72, 0x8f1f2c, -0.02);
  disc(1.4, 0xd9571c, 0);
  disc(0.98, 0xf59a26, 0.02);
  const ray = new THREE.ShapeGeometry(leafShape(0.11, 0.8), 16);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const m = new THREE.Mesh(ray, new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc445 : 0xf08a20 }));
    m.position.set(-Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.03 + (i % 2) * 0.004);
    m.rotation.z = a;
    halo.add(m);
  }
  [[1.72, 0.08], [1.44, 0.035]].forEach(([r, t]) =>
    part(new THREE.TorusGeometry(r, t, 12, 128), C.GOLD, { parent: halo, outline: 0 }));
  const ring = (r: number) => new THREE.CatmullRomCurve3(
    Array.from({ length: 40 }, (_, i) => new V3(Math.cos((i / 40) * Math.PI * 2) * r, Math.sin((i / 40) * Math.PI * 2) * r, 0.05)), true);
  beadsOn(ring(1.58), 56, 0.046, [C.GOLD_L, C.GOLD_L, C.RED], halo);
  const big = slab(leafShape(0.15, 0.5, 0.09), 0.04, 0.02), inner = slab(leafShape(0.075, 0.27, 0.05), 0.04, 0.015);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const g = new THREE.Group();
    g.position.set(-Math.sin(a) * 1.77, Math.cos(a) * 1.77, 0);
    g.rotation.z = a;
    halo.add(g);
    part(big, C.GOLD, { parent: g, outline: 1.07 });
    part(inner, 0xff6a1c, { parent: g, pos: [0, 0.06, 0.025], outline: 0 });
    part(sphere(0.05, 12), C.GOLD_L, { parent: g, pos: [0.14, 0.02, 0], outline: 1.12 });
  }
  return halo;
}

/** Mushika, sitting up with a modak, looking at his lord. */
export function buildMouse(kit: Kit, scene: THREE.Scene) {
  const { part, sphere, clay, cord, taperTube, modak } = kit;
  const mouse = new THREE.Group();
  mouse.position.set(1.85, 0, 1.95);
  mouse.rotation.y = -1.5;
  scene.add(mouse);
  const head = new THREE.Group();
  mouse.add(head);
  clay([
    blob([0, 0.24, -0.04], [0.23, 0.25, 0.26]), blob([0, 0.42, 0.04], [0.16, 0.19, 0.16]),
    blob([-0.16, 0.13, 0], [0.1, 0.13, 0.17]), blob([0.16, 0.13, 0], [0.1, 0.13, 0.17]),
    cone([-0.15, 0.04, 0.02], [-0.17, 0.03, 0.22], 0.04, 0.032), cone([0.15, 0.04, 0.02], [0.17, 0.03, 0.22], 0.04, 0.032),
  ], C.GREY, { blend: 0.08, cell: 0.018, outline: 0.012, parent: mouse });
  clay([blob([0, 0.62, 0.07], [0.15, 0.14, 0.15]), cone([0, 0.6, 0.12], [0, 0.57, 0.31], 0.1, 0.028)],
       C.GREY, { blend: 0.06, cell: 0.015, outline: 0.011, parent: head });
  part(sphere(0.13, 20), 0xd9d1d6, { parent: mouse, pos: [0, 0.27, 0.13], scale: [0.95, 1.35, 0.75], outline: 0 });
  part(sphere(0.03, 12), C.PINK, { parent: head, pos: [0, 0.572, 0.34], outline: 1.15 });
  [-1, 1].forEach((s) => {
    part(sphere(0.105, 20), C.GREY, { parent: head, pos: [s * 0.14, 0.75, 0.02], scale: [1, 1.05, 0.28], rot: [0, s * 0.35, 0], outline: 1.1 });
    part(sphere(0.072, 16), C.PINK, { parent: head, pos: [s * 0.14, 0.75, 0.04], scale: [1, 1.05, 0.25], rot: [0, s * 0.35, 0], outline: 0 });
    part(sphere(0.028, 12), C.DARK, { parent: head, pos: [s * 0.085, 0.66, 0.19], outline: 0 });
    part(sphere(0.008, 8), 0xffffff, { parent: head, pos: [s * 0.085 + 0.012, 0.672, 0.214], outline: 0 });
    [-0.02, 0.025].forEach((dy) =>
      cord([[s * 0.04, 0.575, 0.29], [s * 0.15, 0.575 + dy, 0.3], [s * 0.26, 0.56 + dy * 2, 0.27]], 0.0035, C.WHITE, head));
    taperTube([[s * 0.13, 0.42, 0.08], [s * 0.14, 0.35, 0.2], [s * 0.07, 0.36, 0.27]], 0.042, 0.03, C.GREY, { parent: mouse });
  });
  modak(mouse, [0, 0.3, 0.28], 0.9);
  cord(Array.from({ length: 13 }, (_, i): Vec3 => {
    const a = Math.PI + (i / 12) * 3.2;
    return [Math.sin(a) * 0.34, 0.035, Math.cos(a) * 0.34];
  }), 0.022, C.PINK, mouse);
  cord([[-0.11, 0.49, 0.11], [0, 0.455, 0.19], [0.11, 0.49, 0.11]], 0.018, C.GOLD, mouse);
  return { mouse, head };
}

/** Diyas: clay-red oil lamps with a flickering flame. */
export function buildLamps(kit: Kit, scene: THREE.Scene) {
  const { part } = kit;
  const bowl = new THREE.LatheGeometry(
    [[0, 0], [0.12, 0.01], [0.23, 0.08], [0.27, 0.17], [0.23, 0.18], [0.18, 0.12], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 32);
  const flameGeo = new THREE.LatheGeometry(
    [[0, 0], [0.05, 0.02], [0.068, 0.07], [0.048, 0.14], [0.02, 0.21], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
  return ([[-2.4, 1.15], [2.6, 1.0], [-1.95, 2.45], [2.15, 2.6]] as const).map(([x, z], i) => {
    const d = new THREE.Group();
    d.position.set(x, 0, z);
    d.rotation.y = Math.atan2(x, z);
    scene.add(d);
    part(bowl, 0xa2482c, { parent: d, outline: 1.06 });
    part(new THREE.TorusGeometry(0.25, 0.018, 8, 32), C.GOLD, { parent: d, pos: [0, 0.175, 0], rot: [Math.PI / 2, 0, 0], outline: 0 });
    const flame = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: 0xffa726 }));
    const core = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: 0xfff1a8, depthTest: false }));
    core.scale.setScalar(0.5);
    core.position.y = 0.02;
    flame.add(core);
    flame.position.set(0, 0.14, 0.12);
    d.add(flame);
    let light: THREE.PointLight | null = null;
    if (i < 2) {
      light = new THREE.PointLight(0xff9a3c, 3, 6, 1.6);
      light.position.set(0, 0.5, 0.1);
      d.add(light);
    }
    return { flame, light, seed: i * 7 };
  });
}
