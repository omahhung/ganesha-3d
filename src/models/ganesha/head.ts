import * as THREE from 'three';
import { blob, cone } from '../../lib/sculpt';
import type { Vec3 } from '../../lib/types';
import { C, type Kit } from './kit';

const V3 = THREE.Vector3;

/** Elephant head: face and trunk, ears, eyes, tusks, tilak and crown. */
export function buildHead(kit: Kit, parent: THREE.Object3D) {
  const { part, sphere, clay, cord, beadsOn, band, slab, leafShape, taperTube } = kit;
  const head = new THREE.Group();
  parent.add(head);

  // Trunk: curls to Ganesha's left, toward the modaks
  const trunkCurve = new THREE.CatmullRomCurve3(([
    [0, 3.62, 0.55], [0, 3.24, 0.98], [0.02, 2.82, 1.17], [0.12, 2.46, 1.28], [0.36, 2.26, 1.33],
    [0.62, 2.29, 1.3], [0.76, 2.47, 1.24], [0.68, 2.6, 1.22],
  ] as Vec3[]).map((p) => new V3(...p)));
  const trunkPts = Array.from({ length: 22 }, (_, i) => trunkCurve.getPointAt(i / 21).toArray());
  const R0 = 0.29, R1 = 0.065;
  /** Wide where it leaves the face, slimming quickly toward the tip. */
  const radius = (u: number) => R1 + (R0 - R1) * (1 - u) ** 1.45;

  const face = clay([
    blob([0, 3.72, 0.16], [0.62, 0.66, 0.56]),
    blob([-0.22, 4.04, 0.34], [0.33, 0.3, 0.32]), blob([0.22, 4.04, 0.34], [0.33, 0.3, 0.32]), // forehead domes
    blob([-0.3, 3.55, 0.42], 0.26), blob([0.3, 3.55, 0.42], 0.26),                             // cheeks
    cone([-0.22, 3.55, 0.55], [-0.3, 3.4, 0.74], 0.13, 0.09),                                  // tusk sockets
    cone([0.22, 3.55, 0.55], [0.3, 3.4, 0.74], 0.13, 0.09),
    blob([0, 3.2, 0.42], [0.2, 0.14, 0.2]),                                                    // lower lip
    ...trunkPts.slice(1).map((p, i) => cone(trunkPts[i]!, p, radius(i / 21), radius((i + 1) / 21))),
  ], C.SKIN, { blend: 0.12, cell: 0.026, parent: head });
  const front = (x: number, y: number, lift = 0.008) => face.project([x, y, 2.5], [0, 0, -1], lift);

  // Trunk wrinkles, following its taper
  for (let i = 0; i < 13; i++) {
    const u = 0.22 + i * 0.053, p = trunkCurve.getPointAt(u), t = trunkCurve.getTangentAt(u);
    const r = radius(u);
    const ring = part(new THREE.TorusGeometry(r, 0.008, 6, 40, Math.PI * 1.1), C.SKIN_DARK, { parent: head, outline: 0 });
    // half ring on the front side of the trunk
    const side = new V3(1, 0, 0).addScaledVector(t, -t.x).normalize();
    const out = new V3().crossVectors(t, side).normalize();
    if (out.z < 0) out.negate();
    ring.position.copy(p);
    ring.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, out, new V3().crossVectors(side, out)));
    ring.rotateZ(-Math.PI * 0.05);
  }

  // Eyes: almond white, iris, heavy upper lid and brow
  [-1, 1].forEach((s) => {
    const eye = new THREE.Group();
    eye.position.set(...front(s * 0.3, 3.82, -0.012));
    eye.rotation.set(-0.08, s * 0.42, s * 0.07);
    head.add(eye);
    part(sphere(0.1, 24), C.WHITE, { parent: eye, scale: [1.25, 0.66, 0.42], outline: 1.1 });
    part(sphere(0.047, 20), 0x5a2c12, { parent: eye, pos: [-s * 0.008, -0.004, 0.034], scale: [1, 1, 0.45], outline: 0 });
    part(sphere(0.026, 14), C.DARK, { parent: eye, pos: [-s * 0.008, -0.004, 0.052], scale: [1, 1, 0.4], outline: 0 });
    part(sphere(0.011, 8), 0xffffff, { parent: eye, pos: [-s * 0.008 + 0.018, 0.018, 0.064], outline: 0 });
    const arc = (w: number, y: number, h: number, z: number): Vec3[] =>
      [[-w, y, z - 0.03], [-w * 0.5, y + h * 0.8, z], [0, y + h, z + 0.008], [w * 0.5, y + h * 0.8, z], [w, y, z - 0.03]];
    cord(arc(0.135, 0.002, 0.07, 0.048), 0.018, C.SKIN_DARK, eye); // lid
    cord(arc(0.15, 0.09, 0.075, 0.04), 0.012, C.DARK, eye);        // brow
  });

  // Tripundra (three lines of ash) and the red tilak over them
  [4.0, 4.055, 4.11].forEach((y) =>
    cord([-0.17, -0.11, -0.05, 0, 0.05, 0.11, 0.17].map((x) => front(x, y - x * x * 0.5)), 0.012, C.WHITE, head));
  cord([3.95, 4.02, 4.09, 4.16].map((y) => front(0, y, 0.026)), 0.022, C.RED, head);
  part(sphere(0.04, 14), C.RED, { parent: head, pos: front(0, 3.97, 0.022), scale: [1, 1.3, 0.6], outline: 0 });

  // Ears: broad fans, cupped, with a gold earring on each lobe
  const earShape = new THREE.Shape();
  earShape.moveTo(0, 0.34);
  earShape.bezierCurveTo(0.2, 0.95, 1.12, 0.92, 1.1, 0.16);
  earShape.bezierCurveTo(1.09, -0.34, 0.9, -0.62, 0.58, -0.72);
  earShape.bezierCurveTo(0.34, -0.8, 0.2, -0.5, 0, -0.34);
  earShape.closePath();
  const cup = (x: number) => 0.2 * x * x; // forward curl toward the rim
  // One closed surface: front and back rings from the middle out to the rim,
  // colored per vertex so the pink of the inner ear fades into the skin.
  const rim = earShape.getSpacedPoints(96).slice(0, 96), mid = new THREE.Vector2(0.45, 0.04);
  const RINGS = 14, skin = new THREE.Color(C.SKIN), pink = new THREE.Color(C.EAR_IN), tint = new THREE.Color();
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const thick = (t: number) => 0.065 * Math.sqrt(Math.max(1 - t ** 4, 0));
  for (const face of [1, -1]) {
    const start = pos.length / 3;
    for (let j = 0; j <= RINGS; j++) {
      const t = j / RINGS;
      for (const o of rim) {
        const x = mid.x + (o.x - mid.x) * t, y = mid.y + (o.y - mid.y) * t;
        // the hollow of the ear sits a little behind the rim
        const hollow = face > 0 ? -0.045 * Math.max(1 - (t / 0.8) ** 2, 0) : 0;
        pos.push(x, y, cup(x) + face * thick(t) + hollow);
        const k = face > 0 ? THREE.MathUtils.smoothstep(t, 0.62, 0.78) : 1;
        tint.lerpColors(pink, skin, k);
        col.push(tint.r, tint.g, tint.b);
      }
    }
    for (let j = 0; j < RINGS; j++) for (let i = 0; i < 96; i++) {
      const p = start + j * 96 + i, q = start + j * 96 + ((i + 1) % 96);
      // the outline runs clockwise, which decides the winding
      if (face > 0) idx.push(p, q, p + 96, q, q + 96, p + 96);
      else idx.push(p, p + 96, q, q, p + 96, q + 96);
    }
  }
  const earGeo = new THREE.BufferGeometry();
  earGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  earGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  earGeo.setIndex(idx);
  earGeo.computeVertexNormals();
  const earMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: kit.ramp, side: THREE.DoubleSide });
  const inkPts = rim.map((p) => new V3(p.x, p.y, cup(p.x)));
  const earInk = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(inkPts, true), 192, 0.022, 8, true);
  const ears: { pivot: THREE.Group; s: number }[] = [];
  [-1, 1].forEach((s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.5, 3.74, 0.05);
    head.add(pivot);
    const ear = new THREE.Group();
    // mirrored for the other side
    ear.rotation.y = -s * 0.22;
    ear.scale.set(s * 0.82, 0.85, 1);
    pivot.add(ear);
    const fan = new THREE.Mesh(earGeo, earMat);
    fan.castShadow = fan.receiveShadow = true;
    fan.add(new THREE.Mesh(earInk, kit.outlineMat));
    ear.add(fan);
    const vein = (pts: [number, number][]) =>
      cord(pts.map(([x, y]) => [x, y, cup(x) + 0.028]), 0.009, C.SKIN_DARK, ear);
    vein([[0.16, 0.08], [0.3, 0.24], [0.5, 0.33]]);
    vein([[0.16, -0.04], [0.3, -0.16], [0.46, -0.26]]);
    part(new THREE.TorusGeometry(0.11, 0.028, 12, 32), C.GOLD, { parent: ear, pos: [0.56, -0.8, cup(0.56) + 0.03], outline: 0 });
    part(sphere(0.045, 14), C.RED, { parent: ear, pos: [0.56, -0.93, cup(0.56) + 0.03], outline: 1.15 });
    ears.push({ pivot, s });
  });

  // Tusks: his left one whole, the right one broken (Ekadanta)
  taperTube([[0.29, 3.42, 0.68], [0.39, 3.21, 0.98], [0.47, 3.17, 1.2], [0.47, 3.28, 1.4]], 0.082, 0.016, C.IVORY, { parent: head });
  const stump: Vec3[] = [[-0.29, 3.42, 0.68], [-0.37, 3.26, 0.9], [-0.41, 3.2, 1.02]];
  taperTube(stump, 0.082, 0.064, C.IVORY, { parent: head, cap: false });
  part(new THREE.DodecahedronGeometry(0.062), 0xe8d3a8, { parent: head, pos: stump[2]!, outline: 1.1 });
  [-1, 1].forEach((s) => band([s * 0.29, 3.42, 0.68], [s * 0.38, 3.23, 0.95], 0.32, 0.092, 0.022, C.GOLD, head));

  // Mukuta: tiered crown with jewels and a crest of leaves
  const crown = new THREE.Group();
  crown.position.set(0, 4.25, 0.14);
  crown.rotation.x = -0.06;
  head.add(crown);
  const profile: [number, number][] = [
    [0, 0], [0.5, 0], [0.52, 0.07], [0.45, 0.11], [0.43, 0.27], [0.47, 0.31], [0.36, 0.37], [0.33, 0.54],
    [0.37, 0.58], [0.24, 0.65], [0.21, 0.82], [0.25, 0.86], [0.12, 0.94], [0.07, 1.06], [0.13, 1.14], [0.09, 1.22],
    [0.03, 1.27], [0.02, 1.42], [0, 1.45],
  ];
  part(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48), C.GOLD, { parent: crown, outline: 1.025 });
  const circle = (r: number, y: number) => new THREE.CatmullRomCurve3(
    Array.from({ length: 24 }, (_, i) => new V3(Math.sin((i / 24) * Math.PI * 2) * r, y, Math.cos((i / 24) * Math.PI * 2) * r)), true);
  beadsOn(circle(0.52, 0.035), 44, 0.033, [C.WHITE], crown);
  beadsOn(circle(0.47, 0.31), 26, 0.038, [C.RED, C.GOLD_L], crown);
  beadsOn(circle(0.37, 0.58), 20, 0.034, [C.GREEN_L, C.GOLD_L], crown);
  beadsOn(circle(0.25, 0.86), 14, 0.03, [C.RED, C.GOLD_L], crown);
  const leaf = slab(leafShape(0.11, 0.3), 0.02, 0.014), small = slab(leafShape(0.075, 0.2), 0.02, 0.012);
  const crest = (geo: THREE.BufferGeometry, n: number, r: number, y: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const l = part(geo, C.GOLD_L, { parent: crown, pos: [Math.sin(a) * r, y, Math.cos(a) * r], outline: 1.08 });
      l.rotation.set(-0.12, a, 0, 'YXZ');
    }
  };
  crest(leaf, 14, 0.485, 0.07);
  crest(small, 12, 0.39, 0.36);
  part(sphere(0.085, 20), C.RED, { parent: crown, pos: [0, 0.2, 0.52], scale: [1, 1.35, 0.55], outline: 1.1 });
  part(new THREE.TorusGeometry(0.105, 0.022, 10, 28), C.GOLD_L, { parent: crown, pos: [0, 0.2, 0.52], scale: [1, 1.3, 1], outline: 0 });

  return { ears };
}
