import * as THREE from 'three';
import { sculpt, type Prim } from '../../lib/sculpt';
import { createToonKit } from '../../lib/toon';
import type { Vec3 } from '../../lib/types';

export const C = {
  SKIN: 0xe8865c, SKIN_DARK: 0xc05e42, EAR_IN: 0xf09a86, NAIL: 0xf7c3a8, GOLD: 0xf0b02c, GOLD_L: 0xffd45e,
  RED: 0xb01e30, DHOTI: 0xc92a22, DHOTI_D: 0x951a1c, SILK: 0xf4b223, IVORY: 0xfff1d6, DARK: 0x1a0d08,
  GREEN: 0x2f7d46, GREEN_L: 0x6fae55, PINK: 0xef7f9f, MARIGOLD: 0xff8c14, MARIGOLD2: 0xffc526,
  MODAK: 0xf8e2ad, WOOD: 0x6e3a1e, ROPE: 0xd9772a, GREY: 0x8d8794, WHITE: 0xfff8ec,
} as const;

export type Kit = ReturnType<typeof createKit>;

/** The shared toon kit plus the shapes only this scene needs. */
export function createKit(root: THREE.Object3D) {
  // Four soft bands of light give more volume than the default two.
  const ramp = new THREE.DataTexture(new Uint8Array([110, 165, 220, 255]), 4, 1, THREE.RedFormat);
  ramp.needsUpdate = true;
  const base = createToonKit(root, { accent: C.GOLD, gradientMap: ramp });
  const { part, outlineMat } = base;

  /** A seamless sculpted surface; returns it with helpers to place things on it. */
  function clay(prims: Prim[], color: number, opts: Parameters<typeof sculpt>[1] & { parent?: THREE.Object3D } = {}) {
    const s = sculpt(prims, opts);
    const mesh = part(s.geometry, color, { parent: opts.parent, outline: 0 });
    mesh.add(new THREE.Mesh(s.hull, outlineMat));
    return { mesh, ...s };
  }

  /** Smooth line through points: threads, chains, borders. */
  function cord(points: Vec3[], radius: number, color: number, parent: THREE.Object3D = root, closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
    part(new THREE.TubeGeometry(curve, points.length * 8, radius, 8, closed), color, { parent, outline: 0 });
    return curve;
  }

  /** Beads evenly spaced along a curve, alternating colors. */
  function beadsOn(curve: THREE.Curve<THREE.Vector3>, n: number, r: number, colors: number[], parent: THREE.Object3D = root) {
    const geo = new THREE.SphereGeometry(r, 12, 10);
    for (let i = 0; i < n; i++)
      part(geo, colors[i % colors.length]!, { parent, pos: curve.getPointAt(i / n).toArray(), outline: 1.14 });
  }

  /** Ring around the axis a→b at fraction f. */
  function band(a: Vec3, b: Vec3, f: number, r: number, thick = 0.028, color: number = C.GOLD, parent: THREE.Object3D = root) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const m = part(new THREE.TorusGeometry(r, thick, 10, 32), color, { parent, outline: 0 });
    m.position.copy(A.clone().lerp(B, f));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), B.sub(A).normalize());
    return m;
  }

  /** Flat shape with rounded edges: ears, flames, leaves. */
  function slab(shape: THREE.Shape, depth: number, bevel: number) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24,
    });
    geo.translate(0, 0, -depth / 2);
    return geo;
  }

  /** Pointed leaf / flame outline, base at the origin, tip at (lean, h). */
  function leafShape(w: number, h: number, lean = 0) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(w, h * 0.12, w * 0.75, h * 0.6, lean, h);
    s.bezierCurveTo(-w * 0.55 + lean * 0.3, h * 0.6, -w, h * 0.12, 0, 0);
    return s;
  }

  // Modak: pleated dumpling with a twisted tip
  const modakGeo = new THREE.LatheGeometry(
    [[0, 0], [0.08, 0.005], [0.115, 0.05], [0.105, 0.1], [0.065, 0.15], [0.025, 0.19], [0.012, 0.23], [0, 0.245]]
      .map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const p = modakGeo.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.09 * Math.abs(Math.sin(Math.atan2(z, x) * 6)) * Math.min(y / 0.08, 1);
    p.setXYZ(i, x * k, y, z * k);
  }
  modakGeo.computeVertexNormals();
  const modak = (parent: THREE.Object3D, pos: Vec3, scale = 1) =>
    part(modakGeo, C.MODAK, { parent, pos, scale: [scale, scale, scale], outline: 1.07 });

  return { ...base, clay, cord, beadsOn, band, slab, leafShape, modak, ramp };
}
