import * as THREE from 'three';
import type { Vec3 } from './types';

/** A building block of a sculpted surface. */
export type Prim =
  | { a: Vec3; b: Vec3; ra: number; rb: number }   // rounded cone from a to b
  | { c: Vec3; r: Vec3 };                          // ellipsoid

export const cone = (a: Vec3, b: Vec3, ra: number, rb = ra): Prim => ({ a, b, ra, rb });
export const blob = (c: Vec3, r: Vec3 | number): Prim => ({ c, r: typeof r === 'number' ? [r, r, r] : r });

/** Consecutive rounded cones through the points, radius going from r0 to r1. */
export function chain(points: Vec3[], r0: number, r1: number): Prim[] {
  const n = points.length - 1;
  return points.slice(1).map((p, i) => cone(points[i]!, p, r0 + (r1 - r0) * (i / n), r0 + (r1 - r0) * ((i + 1) / n)));
}

function distance(p: Prim, x: number, y: number, z: number): number {
  if ('c' in p) {
    const px = x - p.c[0], py = y - p.c[1], pz = z - p.c[2], [rx, ry, rz] = p.r;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz);
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  }
  const [ax, ay, az] = p.a;
  const bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az;
  const px = x - ax, py = y - ay, pz = z - az;
  const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1)));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (p.ra + (p.rb - p.ra) * t);
}

/**
 * Smooth union of primitives, meshed with "surface nets". Unlike overlapping
 * meshes it has no visible seams, so limbs and features flow into each other.
 * `blend` is the radius of the smooth join, `cell` the mesh resolution.
 */
export function sculpt(prims: Prim[], { blend = 0.1, cell = 0.04, outline = 0.018 } = {}) {
  const sdf = (x: number, y: number, z: number) => {
    let d = 1e9;
    for (const p of prims) {
      const e = distance(p, x, y, z);
      const h = Math.max(blend - Math.abs(d - e), 0) / blend;
      d = Math.min(d, e) - h * h * blend * 0.25;
    }
    return d;
  };

  const min = new THREE.Vector3(Infinity, Infinity, Infinity), max = min.clone().negate(), v = new THREE.Vector3();
  for (const p of prims) {
    const spheres: [Vec3, number][] = 'c' in p ? [[p.c, Math.max(...p.r)]] : [[p.a, p.ra], [p.b, p.rb]];
    for (const [c, r] of spheres) {
      min.min(v.set(c[0] - r, c[1] - r, c[2] - r));
      max.max(v.set(c[0] + r, c[1] + r, c[2] + r));
    }
  }
  min.subScalar(cell * 2);
  const nx = Math.ceil((max.x - min.x) / cell) + 3, ny = Math.ceil((max.y - min.y) / cell) + 3,
        nz = Math.ceil((max.z - min.z) / cell) + 3;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  // Sample the field, skipping blocks that are clearly far from the surface.
  const field = new Float32Array(nx * ny * nz);
  const B = 6;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const half = (B / 2) * cell;
    const mid = sdf(min.x + bi * cell + half, min.y + bj * cell + half, min.z + bk * cell + half);
    const far = Math.abs(mid) > half * 3;
    for (let k = bk; k < Math.min(bk + B, nz); k++)
      for (let j = bj; j < Math.min(bj + B, ny); j++)
        for (let i = bi; i < Math.min(bi + B, nx); i++)
          field[at(i, j, k)] = far ? mid : sdf(min.x + i * cell, min.y + j * cell, min.z + k * cell);
  }

  // One vertex per cell the surface crosses, at the mean of its edge crossings.
  const pos: number[] = [], normal: number[] = [], index: number[] = [];
  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const corners: Vec3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  const val = new Array<number>(8);
  const e = cell * 0.5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let inside = 0;
    for (let c = 0; c < 8; c++) {
      const [dx, dy, dz] = corners[c]!;
      if ((val[c] = field[at(i + dx, j + dy, k + dz)]!) < 0) inside++;
    }
    if (inside === 0 || inside === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      const va = val[a]!, vb = val[b]!;
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb), ca = corners[a]!, cb = corners[b]!;
      sx += ca[0] + (cb[0] - ca[0]) * t; sy += ca[1] + (cb[1] - ca[1]) * t; sz += ca[2] + (cb[2] - ca[2]) * t;
      n++;
    }
    const x = min.x + (i + sx / n) * cell, y = min.y + (j + sy / n) * cell, z = min.z + (k + sz / n) * cell;
    v.set(sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)).normalize();
    vert[at(i, j, k)] = pos.length / 3;
    pos.push(x, y, z);
    normal.push(v.x, v.y, v.z);
  }

  // One quad per grid edge with a sign change, joining the four cells around it.
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = field[at(i, j, k)]! < 0;
    const V = (x: number, y: number, z: number) => vert[at(x, y, z)]!;
    if (s !== field[at(i + 1, j, k)]! < 0) quad(V(i, j - 1, k - 1), V(i, j, k - 1), V(i, j, k), V(i, j - 1, k), !s);
    if (s !== field[at(i, j + 1, k)]! < 0) quad(V(i - 1, j, k - 1), V(i - 1, j, k), V(i, j, k), V(i, j, k - 1), !s);
    if (s !== field[at(i, j, k + 1)]! < 0) quad(V(i - 1, j - 1, k), V(i, j - 1, k), V(i, j, k), V(i - 1, j, k), !s);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setIndex(index);

  // Ink line: the same mesh pushed out along its normals, drawn back-face only.
  const hull = geometry.clone();
  hull.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((p, i) => p + normal[i]! * outline), 3));

  /** Walk from `from` along `dir` to the surface, and stand `lift` off it. */
  function project(from: Vec3, dir: Vec3, lift = 0): Vec3 {
    const d = new THREE.Vector3(...dir).normalize(), p = new THREE.Vector3(...from);
    for (let i = 0; i < 200; i++) {
      const dist = sdf(p.x, p.y, p.z) - lift;
      if (dist < 0.002) break;
      p.addScaledVector(d, Math.max(dist * 0.7, 0.002));
    }
    return p.toArray();
  }

  return { geometry, hull, project, sdf };
}
