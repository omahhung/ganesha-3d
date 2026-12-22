import * as THREE from 'three';
import type { Vec3 } from './types';

const V3 = THREE.Vector3;

export interface PartOptions {
  outline?: number;
  parent?: THREE.Object3D;
  pos?: Vec3;
  scale?: Vec3;
  rot?: Vec3;
}

/**
 * Cel-shaded modelling kit: toon materials plus an inverted-hull outline.
 * `root` is the default parent for every part.
 */
export function createToonKit(root: THREE.Object3D, { outlineColor = 0x2a0e06, accent = 0xf2b632, gradientMap = null as THREE.Texture | null } = {}) {
  const outlineMat = new THREE.MeshBasicMaterial({ color: outlineColor, side: THREE.BackSide });
  const mats = new Map<number, THREE.MeshToonMaterial>();
  const toon = (c: number) => {
    let m = mats.get(c);
    if (!m) mats.set(c, (m = new THREE.MeshToonMaterial({ color: c, gradientMap })));
    return m;
  };
  const sphere = (r: number, seg = 32) => new THREE.SphereGeometry(r, seg, seg);

  function part(geo: THREE.BufferGeometry, color: number, { outline = 1.04, parent = root, pos, scale, rot }: PartOptions = {}) {
    const m = new THREE.Mesh(geo, toon(color));
    m.castShadow = true;
    m.receiveShadow = true;
    if (pos) m.position.set(...pos);
    if (scale) m.scale.set(...scale);
    if (rot) m.rotation.set(...rot);
    if (outline) {
      const o = new THREE.Mesh(geo, outlineMat);
      o.scale.setScalar(outline);
      m.add(o);
    }
    parent.add(m);
    return m;
  }

  /** Capsule from point a to point b. */
  function limb(a: Vec3, b: Vec3, r: number, color: number, parent = root) {
    const A = new V3(...a), B = new V3(...b);
    const dir = B.clone().sub(A);
    const m = part(new THREE.CapsuleGeometry(r, dir.length(), 8, 16), color, { parent, outline: 1.05 });
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.normalize());
    return m;
  }

  /** Ring (bracelet / armlet) placed at fraction f along a→b. */
  function bangle(a: Vec3, b: Vec3, f: number, r: number, color = accent, parent = root) {
    const A = new V3(...a), B = new V3(...b);
    const m = part(new THREE.TorusGeometry(r, 0.035, 8, 24), color, { parent, outline: 0 });
    m.position.copy(A.clone().lerp(B, f));
    m.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.sub(A).normalize());
    return m;
  }

  /** Tube along a curve whose radius tapers from r0 to r1. */
  function taperGeo(curve: THREE.Curve<THREE.Vector3>, r0: number, r1: number, seg = 48, rad = 16) {
    const geo = new THREE.TubeGeometry(curve, seg, 1, rad);
    const pos = geo.attributes.position, c = new V3(), v = new V3();
    for (let i = 0; i <= seg; i++) {
      curve.getPointAt(i / seg, c);
      const r = r0 + (r1 - r0) * (i / seg);
      for (let j = 0; j <= rad; j++) {
        const k = i * (rad + 1) + j;
        v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  /** Tapered tube with outline and a rounded tip cap. */
  function taperTube(points: Vec3[], r0: number, r1: number, color: number,
                     { parent = root, cap = true, outline = true } = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new V3(...p)));
    const m = new THREE.Mesh(taperGeo(curve, r0, r1), toon(color));
    m.castShadow = true;
    parent.add(m);
    if (outline) parent.add(new THREE.Mesh(taperGeo(curve, r0 + 0.02, r1 + 0.018), outlineMat));
    if (cap) part(sphere(r1, 16), color, { parent, pos: curve.getPointAt(1).toArray(), outline: 1.25 });
    return m;
  }

  return { toon, sphere, part, limb, bangle, taperTube, outlineMat };
}
