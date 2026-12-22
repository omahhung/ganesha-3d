import * as THREE from 'three';
import { blob, chain, cone, type Prim } from '../../lib/sculpt';
import type { Vec3 } from '../../lib/types';
import { C, type Kit } from './kit';

const V3 = THREE.Vector3;
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Torso, legs and dhoti, four arms with hands, and everything worn or held. */
export function buildBody(kit: Kit, god: THREE.Object3D) {
  const { part, sphere, clay, cord, beadsOn, band, slab, leafShape, taperTube, modak } = kit;

  // ---------- Torso ----------
  const torso = clay([
    blob([0, 2.02, 0.2], [1.06, 0.88, 0.96]),                                    // belly
    blob([0, 2.72, 0.0], [0.86, 0.62, 0.62]),                                    // chest
    blob([-0.36, 2.8, 0.3], [0.42, 0.34, 0.34]), blob([0.36, 2.8, 0.3], [0.42, 0.34, 0.34]),
    cone([-0.82, 3.0, -0.08], [0.82, 3.0, -0.08], 0.27),                         // shoulders
    cone([0, 3.0, -0.05], [0, 3.4, 0.08], 0.36),                                 // neck
  ], C.SKIN, { blend: 0.22, cell: 0.036 });
  const front = (x: number, y: number, lift = 0.02) => torso.project([x, y, 3], [0, 0, -1], lift);
  /** Point on the torso at height y, `a` radians around from the front. */
  const around = (a: number, y: number, lift: number) =>
    torso.project([Math.sin(a) * 3, y, 0.1 + Math.cos(a) * 3], [-Math.sin(a), 0, -Math.cos(a)], lift);
  part(sphere(0.055, 14), C.SKIN_DARK, { pos: front(0, 1.86, -0.012), scale: [1, 1.3, 0.6], outline: 0 }); // navel

  // ---------- Legs: lalitasana, his left folded, his right hanging ----------
  clay([blob([0, 1.42, 0.08], [1.08, 0.4, 0.88])], C.DHOTI, { cell: 0.05 });
  clay([cone([0.45, 1.38, 0.2], [1.12, 1.3, 0.92], 0.36, 0.29), cone([1.12, 1.3, 0.92], [0.5, 1.26, 1.14], 0.27, 0.19)],
       C.DHOTI, { blend: 0.1, cell: 0.036 });
  clay([cone([-0.45, 1.38, 0.2], [-0.9, 1.3, 1.32], 0.36, 0.28), cone([-0.9, 1.3, 1.32], [-0.93, 0.92, 1.56], 0.26, 0.2)],
       C.DHOTI, { blend: 0.1, cell: 0.036 });

  /** Foot with five toes, pointing along +z of its own group. */
  function foot(pos: Vec3, rot: Vec3, big: number) {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.set(...rot);
    god.add(g);
    const toes: Prim[] = [0, 1, 2, 3, 4].map((i) => {
      const x = big * (0.12 - i * 0.06), len = 0.37 - i * 0.026, r = i ? 0.031 - i * 0.001 : 0.045;
      return cone([x * 0.9, -0.01, 0.13], [x * 1.12, -0.015, len], r + 0.004, r);
    });
    // flat instep so the five toes stand out from it
    clay([blob([0, 0, 0.02], [0.15, 0.085, 0.19]), cone([0, 0.02, -0.14], [0, 0.01, -0.02], 0.11, 0.09), ...toes],
         C.SKIN, { blend: 0.028, cell: 0.012, outline: 0.01, parent: g });
    [0, 1, 2, 3, 4].forEach((i) => // nails
      part(sphere(i ? 0.018 : 0.027, 10), C.NAIL, {
        parent: g, pos: [big * (0.12 - i * 0.06) * 1.11, i ? 0.014 : 0.024, 0.35 - i * 0.026], scale: [1, 0.45, 1.3], outline: 0,
      }));
  }
  // right shin and foot, resting on the small lotus
  const knee: Vec3 = [-0.93, 0.95, 1.54], ankle: Vec3 = [-0.95, 0.33, 1.88];
  clay([cone(knee, ankle, 0.19, 0.12)], C.SKIN, { cell: 0.03 });
  foot([-0.95, 0.19, 2.02], [0, 0, 0], 1);
  band(knee, ankle, 0.88, 0.14, 0.035);
  band(knee, ankle, 0.97, 0.135, 0.022, C.GOLD_L);
  band([-0.9, 1.3, 1.32], [-0.93, 0.92, 1.56], 0.98, 0.205, 0.045, C.SILK);
  // left foot, folded in
  clay([cone([0.52, 1.27, 1.15], [0.27, 1.3, 1.2], 0.13, 0.095)], C.SKIN, { cell: 0.02, outline: 0.012 }); // ankle
  foot([0.12, 1.31, 1.23], [0.1, -1.3, -0.75], -1);
  band([1.12, 1.3, 0.92], [0.5, 1.26, 1.14], 0.95, 0.2, 0.045, C.SILK);
  band([1.12, 1.3, 0.92], [0.5, 1.26, 1.14], 1.1, 0.13, 0.03);

  // Pleats of the dhoti spilling over the front of the throne
  const pleats = 7;
  for (let i = 0; i < pleats; i++) {
    const k = i / (pleats - 1) - 0.5, x = k * 0.52, len = 1 - Math.abs(k) * 0.55;
    // They run behind and under the folded left foot, which rests on top of them.
    const pts: Vec3[] = [
      [x * 0.35, 1.45, 0.96], [x * 0.6, 1.14, 1.05], [x * 0.85, 0.98, 1.27],
      [x, 0.94 - len * 0.1, 1.44], [x * 1.2, 0.95 - len * 0.38, 1.53 + (i % 2) * 0.03],
    ];
    taperTube(pts, 0.055, 0.075, i % 2 ? C.DHOTI_D : C.DHOTI, { cap: false, outline: true });
    part(sphere(0.082, 12), C.SILK, { pos: pts.at(-1)!, scale: [1, 0.55, 0.8], outline: 1.15 });
  }

  // Sash at the waist: silk band, gold chain and clasp
  const ringAt = (y: number, lift: number, wave = 0) =>
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      return around(a, y + Math.sin(a * 14) * wave - Math.max(Math.cos(a), 0) * 0.1, lift);
    });
  cord(ringAt(1.66, 0.035), 0.08, C.SILK, god, true);
  beadsOn(cord(ringAt(1.58, 0.11), 0.014, C.GOLD, god, true), 52, 0.032, [C.GOLD_L]);
  part(sphere(0.11, 20), C.RED, { pos: front(0, 1.55, 0.09), scale: [1, 1.2, 0.5], outline: 1.1 });

  // ---------- Vasuki, the snake tied around the belly ----------
  const coil = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return around(a, 1.88 + Math.sin(a * 6) * 0.025 - Math.max(Math.cos(a), 0) * 0.04, 0.055);
  });
  const coilCurve = cord(coil, 0.062, C.GREEN, god, true);
  for (let i = 0; i < 60; i++) {
    const m = part(new THREE.TorusGeometry(0.063, 0.008, 6, 16), C.GREEN_L, { outline: 0 });
    m.position.copy(coilCurve.getPointAt(i / 60));
    m.quaternion.setFromUnitVectors(new V3(0, 0, 1), coilCurve.getTangentAt(i / 60));
  }
  const base = front(-0.62, 1.88, 0.06);
  const neck: Vec3[] = [base, add(base, [-0.1, 0.06, 0.12]), add(base, [-0.12, 0.22, 0.14]), add(base, [-0.09, 0.34, 0.14])];
  taperTube(neck, 0.062, 0.058, C.GREEN, { cap: false });
  const hood = new THREE.Group();
  hood.position.set(...add(neck[3]!, [0, 0.07, 0.01]));
  god.add(hood);
  part(sphere(0.12, 20), C.GREEN, { parent: hood, scale: [1.2, 1.25, 0.45], outline: 1.1 });
  part(sphere(0.07, 16), C.GREEN_L, { parent: hood, pos: [0, -0.025, 0.035], scale: [0.9, 1.3, 0.5], outline: 0 });
  part(sphere(0.055, 14), C.GREEN, { parent: hood, pos: [0, 0.055, 0.07], scale: [1, 0.8, 1.25], outline: 1.14 });
  [-1, 1].forEach((s) => part(sphere(0.015, 8), 0xffe066, { parent: hood, pos: [s * 0.033, 0.075, 0.125], outline: 0 }));
  cord([[0, 0.035, 0.13], [0, 0.015, 0.18], [0.02, -0.005, 0.2]], 0.006, C.RED, hood);

  // ---------- Sacred thread, from his left shoulder to his right hip ----------
  cord(([[0.66, 3.16], [0.56, 2.86], [0.38, 2.55], [0.12, 2.3], [-0.2, 2.12], [-0.55, 1.98], [-0.82, 1.9]] as const)
    .map(([x, y]) => front(x, y, 0.022)), 0.014, C.WHITE);

  // ---------- Necklaces and marigold garland ----------
  const drape = (w: number, top: number, drop: number, lift: number) =>
    Array.from({ length: 13 }, (_, i) => {
      const k = i / 6 - 1;
      return front(k * w, top - drop * (1 - k * k), lift);
    });
  beadsOn(cord(drape(0.34, 3.1, 0.2, 0.03), 0.03, C.GOLD), 14, 0.042, [C.GOLD_L, C.RED]);
  cord(drape(0.52, 3.12, 0.46, 0.03), 0.018, C.GOLD);
  part(sphere(0.09, 18), C.GREEN, { pos: front(0, 2.63, 0.07), scale: [1, 1.2, 0.55], outline: 1.1 });
  part(new THREE.TorusGeometry(0.1, 0.022, 8, 24), C.GOLD_L, { pos: front(0, 2.63, 0.075), scale: [1, 1.18, 1], outline: 0 });

  const flower = new THREE.IcosahedronGeometry(0.082, 1);
  const fp = flower.attributes.position!;
  for (let i = 0; i < fp.count; i++) { // ruffled petals
    const v = new V3().fromBufferAttribute(fp, i);
    v.multiplyScalar(1 + 0.16 * Math.sin(v.x * 190) * Math.sin(v.y * 170 + 1) * Math.sin(v.z * 150 + 2));
    fp.setXYZ(i, v.x, v.y, v.z);
  }
  flower.computeVertexNormals();
  const garland = new THREE.CatmullRomCurve3(([
    [-0.72, 3.28, -0.05], front(-0.76, 2.9, 0.08), front(-0.72, 2.45, 0.09), front(-0.5, 2.18, 0.1),
    [-0.18, 2.12, 1.24], [0.14, 2.06, 1.2], front(0.55, 2.16, 0.1), front(0.73, 2.48, 0.09), front(0.76, 2.9, 0.08),
    [0.72, 3.28, -0.05],
  ] as Vec3[]).map((p) => new V3(...p)));
  for (let i = 0; i <= 40; i++)
    part(flower, [C.MARIGOLD, C.MARIGOLD2, C.MARIGOLD, C.WHITE][i % 4]!, {
      pos: garland.getPointAt(i / 40).toArray(), rot: [i, i * 2.1, i * 0.7], outline: 1.1,
    });

  // ---------- Arms ----------
  /** Shoulder → elbow → wrist, with armlet and bracelets. */
  function arm(S: Vec3, E: Vec3, W: Vec3) {
    clay([cone(S, E, 0.23, 0.15), cone(E, W, 0.155, 0.1)], C.SKIN, { blend: 0.08, cell: 0.03 });
    band(S, E, 0.55, 0.197, 0.033);
    const up = new V3(...E).sub(new V3(...S)).normalize();
    const gem = new V3(...S).lerp(new V3(...E), 0.55).add(new V3(0, 0, 0.215).projectOnPlane(up));
    part(sphere(0.055, 14), C.RED, { pos: gem.toArray(), scale: [1, 1.2, 0.6], outline: 1.15 });
    [0.8, 0.87, 0.94].forEach((f, i) => band(E, W, f, 0.118 - i * 0.004, 0.02, i === 1 ? C.RED : C.GOLD_L));
  }

  /** Hand closed around a vertical shaft at `at`; `s` is the side (-1 / 1). */
  function fist(at: Vec3, s: number) {
    const g = new THREE.Group();
    g.position.set(...at);
    god.add(g);
    const fingers = [0, 1, 2, 3].flatMap((i) => {
      const y = 0.105 - i * 0.07;
      return chain([[s * 0.09, y, -0.04], [s * 0.075, y, 0.08], [-s * 0.01, y, 0.11], [-s * 0.08, y, 0.05], [-s * 0.07, y, -0.02]], 0.04, 0.032);
    });
    clay([
      blob([s * 0.05, 0.01, -0.07], [0.1, 0.15, 0.08]), ...fingers,
      ...chain([[s * 0.03, -0.02, -0.1], [-s * 0.07, 0.05, -0.08], [-s * 0.07, 0.13, 0.0]], 0.055, 0.035),
      cone([0, -0.19, -0.08], [s * 0.04, -0.03, -0.07], 0.095, 0.1),
    ], C.SKIN, { blend: 0.035, cell: 0.014, outline: 0.011, parent: g });
  }

  // Upper arms (raised): goad in his right, noose in his left
  const upper = [-1, 1].map((s) => {
    const H: Vec3 = [s * 1.98, 3.72, 0.16];
    arm([s * 0.74, 3.0, -0.14], [s * 1.66, 2.9, -0.16], [s * 1.98, 3.55, 0.08]);
    fist(H, s);
    return H;
  });

  // Lower right: abhaya mudra, open palm toward the devotee
  const wristR: Vec3 = [-1.26, 2.66, 0.86];
  arm([-0.82, 2.88, 0.08], [-1.34, 2.24, 0.34], wristR);
  const palm = new THREE.Group();
  palm.position.set(-1.27, 2.88, 0.96);
  palm.rotation.set(-0.08, 0.22, 0.08);
  god.add(palm);
  clay([
    blob([0, 0, 0], [0.17, 0.19, 0.07]),
    ...[-0.105, -0.035, 0.035, 0.105].flatMap((x, i) => {
      const len = [0.19, 0.24, 0.26, 0.22][i]!;
      return [cone([x, 0.12, 0], [x * 1.08, 0.12 + len, 0.005], 0.04, 0.031)];
    }),
    ...chain([[0.09, -0.08, 0], [0.2, 0.01, 0.015], [0.235, 0.13, 0.02]], 0.062, 0.035),
    cone([0.01, -0.22, -0.06], [0, -0.08, -0.01], 0.095, 0.11),
  ], C.SKIN, { blend: 0.03, cell: 0.013, outline: 0.011, parent: palm });
  part(new THREE.TorusGeometry(0.072, 0.011, 8, 28), C.RED, { parent: palm, pos: [0, 0, 0.07], outline: 0 });
  part(sphere(0.03, 12), C.RED, { parent: palm, pos: [0, 0, 0.07], scale: [1, 1, 0.5], outline: 0 });

  // Lower left: cupped hand holding the bowl of modaks
  arm([0.82, 2.88, 0.08], [1.42, 2.2, 0.34], [1.27, 1.96, 0.86]);
  const bowl = new THREE.Group();
  bowl.position.set(1.18, 2.2, 1.14);
  god.add(bowl);
  clay([
    blob([0.02, -0.26, -0.03], [0.19, 0.075, 0.19]),
    ...[-0.13, -0.045, 0.045, 0.13].flatMap((z) =>
      chain([[0.05, -0.27, z - 0.05], [-0.16, -0.25, z], [-0.28, -0.15, z * 1.1]], 0.045, 0.032)),
    ...chain([[0.14, -0.26, 0.05], [0.29, -0.18, 0.1], [0.31, -0.06, 0.12]], 0.06, 0.036),
    cone([0.09, -0.25, -0.26], [0.04, -0.27, -0.06], 0.095, 0.11),
  ], C.SKIN, { blend: 0.035, cell: 0.014, outline: 0.011, parent: bowl });
  const dish = [[0, -0.2], [0.14, -0.19], [0.25, -0.13], [0.31, -0.02], [0.34, 0.01], [0.3, 0.02], [0.23, -0.09], [0, -0.14]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  part(new THREE.LatheGeometry(dish, 48), C.GOLD, { parent: bowl, outline: 1.035 });
  part(new THREE.TorusGeometry(0.325, 0.022, 8, 48), C.GOLD_L, { parent: bowl, pos: [0, 0.012, 0], rot: [Math.PI / 2, 0, 0], outline: 0 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    modak(bowl, [Math.cos(a) * 0.17, -0.09, Math.sin(a) * 0.17], 0.85);
  }
  modak(bowl, [0, 0.02, 0], 1);

  // ---------- Ankusha (elephant goad) ----------
  const goad = new THREE.Group();
  goad.position.set(...upper[0]!);
  god.add(goad);
  part(new THREE.CylinderGeometry(0.035, 0.035, 1.15, 14), C.WOOD, { parent: goad, pos: [0, 0.18, 0], outline: 1.2 });
  [-0.38, 0.22, 0.7].forEach((y) => part(new THREE.TorusGeometry(0.047, 0.018, 8, 20), C.GOLD, { parent: goad, pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], outline: 0 }));
  part(sphere(0.065, 14), C.GOLD, { parent: goad, pos: [0, -0.43, 0], outline: 1.15 });
  part(slab(leafShape(0.085, 0.34), 0.02, 0.014), C.GOLD_L, { parent: goad, pos: [0, 0.73, 0], outline: 1.08 });
  taperTube([[0, 0.76, 0], [0.16, 0.82, 0], [0.27, 0.74, 0], [0.24, 0.58, 0]], 0.042, 0.008, C.GOLD_L, { parent: goad });

  // ---------- Pasha (noose): twisted rope ----------
  const noose = new THREE.Group();
  noose.position.set(...upper[1]!);
  god.add(noose);
  function rope(pts: Vec3[], closed: boolean) {
    const path = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p)), closed);
    const n = 90, frames = path.computeFrenetFrames(n, closed);
    [0, Math.PI].forEach((phase) => {
      const strand = Array.from({ length: closed ? n : n + 1 }, (_, i) => {
        const a = phase + (i / n) * Math.PI * 16;
        return path.getPointAt(i / n)
          .addScaledVector(frames.normals[i]!, Math.cos(a) * 0.022)
          .addScaledVector(frames.binormals[i]!, Math.sin(a) * 0.022).toArray();
      });
      const curve = new THREE.CatmullRomCurve3(strand.map((p) => new V3(...p)), closed);
      part(new THREE.TubeGeometry(curve, n * 3, 0.024, 8, closed), phase ? C.ROPE : C.SILK, { parent: noose, outline: 0 });
    });
  }
  rope(Array.from({ length: 16 }, (_, i): Vec3 => {
    const a = (i / 16) * Math.PI * 2;
    return [0.06 + Math.sin(a) * 0.27, 0.5 - Math.cos(a) * 0.33, 0.03];
  }), true);
  rope([[0.06, 0.18, 0.03], [0, 0.02, 0.02], [0.02, -0.3, 0.06], [-0.03, -0.55, 0.1], [0.05, -0.75, 0.06]], false);
  part(sphere(0.065, 14), C.GOLD, { parent: noose, pos: [0.06, 0.18, 0.03], outline: 1.15 });
  part(new THREE.ConeGeometry(0.07, 0.17, 16), C.RED, { parent: noose, pos: [0.05, -0.83, 0.06], outline: 1.12 });

  return { hood };
}
