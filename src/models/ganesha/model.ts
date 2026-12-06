import * as THREE from 'three';
import { createToonKit } from '../../lib/toon';
import type { ModelDefinition, Vec3 } from '../../lib/types';

const V3 = THREE.Vector3;

// ---------- Colors ----------
const SKIN = 0xec8a5e, SKIN_DARK = 0xd9724a, EAR_IN = 0xf3a585, GOLD = 0xf2b632, RED = 0xb8202c,
      DHOTI = 0xd2342a, IVORY = 0xfff4dc, DARK = 0x1a0d08, GREEN = 0x2f8a4a, PINK = 0xf3a0b8,
      PINK_L = 0xf9cfdb, MARIGOLD = 0xff9a1a, MARIGOLD2 = 0xffcc33, MODAK = 0xf7e3b0;

const ganesha: ModelDefinition = {
  background: 0x2a0f22,
  fog: { near: 16, far: 34 },
  camera: { position: [2.5, 3.6, 9.5], target: [0, 2.6, 0] },
  mantra: { text: 'ॐ गं गणपतये नमः' },

  build({ scene, chant }) {
    // ---------- Lights & floor ----------
    scene.add(new THREE.HemisphereLight(0xfff1dd, 0x5a2a3a, 1.3));
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.8);
    sun.position.set(4, 10, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3 });
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xff9a4a, 0.8);
    rim.position.set(-5, 5, -6);
    scene.add(rim);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshToonMaterial({ color: 0xe9dcc6 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // ---------- Kit ----------
    const god = new THREE.Group();
    scene.add(god);
    const { sphere, part, limb, bangle, taperTube } = createToonKit(god, { accent: GOLD });

    // Modak: the dumpling-shaped sweet (lathe profile with a pointed top)
    const modakGeo = new THREE.LatheGeometry(
      [[0, 0], [0.08, 0.01], [0.11, 0.05], [0.1, 0.1], [0.06, 0.16], [0.02, 0.21], [0, 0.23]].map(([x, y]) => new THREE.Vector2(x, y)), 12);
    const modak = (parent: THREE.Object3D, pos: Vec3) => part(modakGeo, MODAK, { parent, pos, outline: 1.08 });

    // ---------- Lotus throne ----------
    part(new THREE.CylinderGeometry(1.5, 1.65, 0.3, 48), 0x8a2a1f, { pos: [0, 0.15, 0], outline: 1.02 });
    part(new THREE.TorusGeometry(1.58, 0.05, 8, 64), GOLD, { pos: [0, 0.3, 0], rot: [Math.PI / 2, 0, 0], outline: 0 });
    part(new THREE.CylinderGeometry(1.1, 1.3, 0.5, 48), 0x9b3324, { pos: [0, 0.55, 0], outline: 1.02 });
    for (let ring = 0; ring < 2; ring++) {
      const n = ring ? 14 : 16;
      for (let i = 0; i < n; i++) {
        const g = new THREE.Group();
        g.rotation.y = (i / n) * Math.PI * 2 + ring * 0.2;
        god.add(g);
        part(sphere(0.5, 20), ring ? PINK_L : PINK, {
          parent: g, pos: [0, ring ? 0.85 : 0.55, ring ? 0.95 : 1.25],
          scale: [0.42, 0.22, 1], rot: [ring ? -0.9 : -0.55, 0, 0], outline: 1.04
        });
      }
    }
    part(new THREE.CylinderGeometry(1.05, 1.05, 0.22, 48), RED, { pos: [0, 1.0, 0], outline: 1.03 }); // cushion
    part(new THREE.TorusGeometry(1.05, 0.04, 8, 64), GOLD, { pos: [0, 1.1, 0], rot: [Math.PI / 2, 0, 0], outline: 0 });

    // ---------- Prabhavali (halo of flames) ----------
    const halo = new THREE.Group();
    halo.position.set(0, 3.5, -0.9);
    god.add(halo);
    part(new THREE.CircleGeometry(1.7, 64), 0xff8a2a, { parent: halo, outline: 0 });
    part(new THREE.CircleGeometry(1.25, 64), 0xffc04a, { parent: halo, pos: [0, 0, 0.01], outline: 0 });
    part(new THREE.TorusGeometry(1.7, 0.08, 12, 96), GOLD, { parent: halo, outline: 1.03 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const f = part(new THREE.ConeGeometry(0.11, 0.38, 12), GOLD, {
        parent: halo, pos: [Math.cos(a) * 1.92, Math.sin(a) * 1.92, 0], outline: 1.06
      });
      f.rotation.z = a - Math.PI / 2;
    }

    // ---------- Body ----------
    part(sphere(1), DHOTI, { pos: [0, 1.45, 0.1], scale: [1.15, 0.45, 1.0], outline: 1.03 });         // hips / dhoti
    part(sphere(1), SKIN, { pos: [0, 2.05, 0.2], scale: [1.1, 1.0, 1.0], outline: 1.03 });            // belly
    part(sphere(0.06, 12), SKIN_DARK, { pos: [0, 2.0, 1.19], outline: 0 });                          // navel
    part(sphere(0.8), SKIN, { pos: [0, 2.75, 0], scale: [1.15, 0.9, 0.8], outline: 1.03 });          // chest

    // Vasuki — the snake belt, with raised hood
    part(new THREE.TorusGeometry(1.0, 0.075, 12, 64), GREEN, { pos: [0, 1.8, 0.2], scale: [1.13, 1.0, 1], rot: [Math.PI / 2, 0, 0], outline: 1.06 });
    const snake = new THREE.Group();
    snake.position.set(0.25, 1.85, 1.15);
    god.add(snake);
    taperTube([[0, -0.05, 0], [0.05, 0.12, 0.08], [0.02, 0.28, 0.12]], 0.075, 0.07, GREEN, { parent: snake, cap: false });
    part(sphere(0.14), GREEN, { parent: snake, pos: [0.02, 0.33, 0.12], scale: [1.4, 1.1, 0.5], outline: 1.08 }); // hood
    part(sphere(0.07), 0x3fa25c, { parent: snake, pos: [0.02, 0.32, 0.18], scale: [1, 0.8, 1], outline: 0 });
    [-1, 1].forEach((s) => part(sphere(0.018, 8), 0xffe066, { parent: snake, pos: [0.02 + s * 0.04, 0.34, 0.24], outline: 0 }));

    // Legs: lalitasana — left leg folded, right leg pendant
    limb([0.5, 1.35, 0.2], [1.05, 1.3, 1.0], 0.3, DHOTI);           // left thigh
    limb([1.05, 1.3, 1.0], [0.15, 1.27, 1.1], 0.21, SKIN);          // left shin, folded
    part(sphere(0.2), SKIN, { pos: [-0.02, 1.3, 1.1], scale: [1.4, 0.7, 0.8], rot: [0, 0, 0.2], outline: 1.06 }); // left foot
    bangle([1.05, 1.3, 1.0], [0.15, 1.27, 1.1], 0.85, 0.22);
    limb([-0.5, 1.35, 0.2], [-0.9, 1.3, 1.35], 0.3, DHOTI);         // right thigh
    limb([-0.9, 1.3, 1.35], [-0.95, 0.35, 1.85], 0.2, SKIN);        // right shin
    part(sphere(0.2), SKIN, { pos: [-0.95, 0.2, 2.0], scale: [0.95, 0.55, 1.4], outline: 1.06 }); // right foot
    bangle([-0.9, 1.3, 1.35], [-0.95, 0.35, 1.85], 0.85, 0.21);
    // small lotus footrest
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group();
      g.position.set(-0.95, 0.03, 2.0);
      g.rotation.y = (i / 8) * Math.PI * 2;
      god.add(g);
      part(sphere(0.3, 16), PINK, { parent: g, pos: [0, 0.03, 0.3], scale: [0.4, 0.15, 1], rot: [-0.4, 0, 0], outline: 1.05 });
    }

    // Marigold garland
    const garland = new THREE.CatmullRomCurve3(([
      [-0.78, 3.15, 0.15], [-0.65, 2.75, 0.75], [0, 2.6, 1.05], [0.65, 2.75, 0.75], [0.78, 3.15, 0.15], [0, 3.2, -0.5]
    ] as Vec3[]).map((p) => new V3(...p)), true);
    for (let i = 0; i < 46; i++) {
      part(sphere(0.075, 10), i % 2 ? MARIGOLD : MARIGOLD2, { pos: garland.getPointAt(i / 46).toArray(), outline: 0 });
    }
    part(new THREE.TorusGeometry(0.42, 0.05, 10, 40), GOLD, { pos: [0, 3.18, 0.1], scale: [1.2, 1, 1], rot: [Math.PI / 2 - 0.25, 0, 0], outline: 0 }); // necklace
    part(sphere(0.07, 12), RED, { pos: [0, 3.05, 0.6], outline: 0 }); // pendant gem

    // ---------- Four arms ----------
    const sh = (s: number, y: number, z: number): Vec3 => [s * 0.88, y, z];
    // Upper arms (raised)
    [-1, 1].forEach((s) => {
      const S = sh(s, 3.05, -0.1), E: Vec3 = [s * 1.55, 3.05, -0.15], H: Vec3 = [s * 1.7, 3.75, 0.05];
      part(sphere(0.22), SKIN, { pos: S, outline: 1.04 });
      limb(S, E, 0.17, SKIN);
      limb(E, H, 0.14, SKIN);
      bangle(S, E, 0.6, 0.19);
      bangle(E, H, 0.85, 0.16);
      part(sphere(0.15), SKIN, { pos: H, scale: [1, 1.1, 0.8], outline: 1.06 });
    });
    // Lower arms
    const LR: Record<'S' | 'E' | 'H', Vec3> = { S: sh(-1, 2.9, 0.1), E: [-1.35, 2.3, 0.4], H: [-1.25, 2.75, 0.9] }; // abhaya
    const LL: Record<'S' | 'E' | 'H', Vec3> = { S: sh(1, 2.9, 0.1), E: [1.4, 2.25, 0.4], H: [1.2, 2.0, 1.0] };       // modak bowl
    [LR, LL].forEach(({ S, E, H }) => {
      part(sphere(0.21), SKIN, { pos: S, outline: 1.04 });
      limb(S, E, 0.16, SKIN);
      limb(E, H, 0.14, SKIN);
      bangle(S, E, 0.55, 0.18);
      bangle(E, H, 0.85, 0.16);
    });

    // Abhaya mudra: open palm raised, facing the devotee
    const palm = new THREE.Group();
    palm.position.set(-1.25, 2.85, 0.95);
    palm.rotation.set(-0.15, 0.25, 0.1);
    god.add(palm);
    part(sphere(0.16), SKIN, { parent: palm, scale: [1, 1.15, 0.45], outline: 1.06 });
    [-0.09, -0.03, 0.03, 0.09].forEach((x, i) =>
      part(new THREE.CapsuleGeometry(0.035, i === 1 || i === 2 ? 0.17 : 0.13, 4, 8), SKIN, { parent: palm, pos: [x, 0.25, 0], outline: 1.1 }));
    part(new THREE.CapsuleGeometry(0.04, 0.1, 4, 8), SKIN, { parent: palm, pos: [0.17, 0.02, 0.02], rot: [0, 0, -0.8], outline: 1.1 });
    part(sphere(0.035, 10), RED, { parent: palm, pos: [0, 0, 0.075], outline: 0 }); // auspicious mark on palm

    // Bowl of modaks in lower left hand
    part(sphere(0.15), SKIN, { pos: LL.H, scale: [1.1, 0.6, 1], outline: 1.06 });
    const bowl = new THREE.Group();
    bowl.position.set(1.2, 2.12, 1.0);
    god.add(bowl);
    part(new THREE.SphereGeometry(0.28, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), GOLD, { parent: bowl, outline: 1.04 }).material.side = THREE.DoubleSide;
    part(new THREE.TorusGeometry(0.28, 0.025, 8, 32), GOLD, { parent: bowl, rot: [Math.PI / 2, 0, 0], outline: 0 });
    [[0, 0], [0.13, 0.04], [-0.12, 0.06], [0.02, -0.12], [0.04, 0.13]].forEach(([x, z], i) => modak(bowl, [x, i ? -0.06 : 0.02, z]));

    // Ankusha (elephant goad) in upper right hand
    const ankusha = new THREE.Group();
    ankusha.position.set(-1.7, 3.75, 0.05);
    ankusha.rotation.z = 0.15;
    god.add(ankusha);
    part(new THREE.CylinderGeometry(0.03, 0.03, 1.3, 10), GOLD, { parent: ankusha, pos: [0, 0.2, 0], outline: 1.15 });
    part(new THREE.ConeGeometry(0.06, 0.25, 10), GOLD, { parent: ankusha, pos: [0, 0.97, 0], outline: 1.1 });
    part(new THREE.TorusGeometry(0.13, 0.03, 8, 20, Math.PI * 1.15), GOLD, { parent: ankusha, pos: [0.13, 0.78, 0], rot: [0, 0, Math.PI * 0.95], outline: 0 });
    part(sphere(0.06, 12), GOLD, { parent: ankusha, pos: [0, -0.47, 0], outline: 0 });

    // Pasha (noose) in upper left hand
    const pasha = new THREE.Group();
    pasha.position.set(1.7, 3.75, 0.05);
    god.add(pasha);
    part(new THREE.TorusGeometry(0.3, 0.035, 10, 40), 0xd94f1e, { parent: pasha, pos: [0.05, 0.45, 0.05], rot: [0, 0.3, 0], outline: 1.06 });
    taperTube([[0, 0, 0], [0.05, -0.25, 0.05], [-0.02, -0.5, 0.08], [0.04, -0.7, 0.05]], 0.035, 0.03, 0xd94f1e, { parent: pasha });

    // ---------- Elephant head ----------
    const head = new THREE.Group();
    god.add(head);
    part(sphere(0.7), SKIN, { parent: head, pos: [0, 3.7, 0.2], scale: [1, 1.05, 0.95], outline: 1.03 });
    [-1, 1].forEach((s) => part(sphere(0.32), SKIN, { parent: head, pos: [s * 0.22, 4.05, 0.42], outline: 0 })); // forehead domes

    // Ears: large fans, with gentle flapping pivots
    const ears: { pivot: THREE.Group; s: number }[] = [];
    [-1, 1].forEach((s) => {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.55, 3.75, 0.05);
      head.add(pivot);
      const ear = new THREE.Group();
      ear.position.set(s * 0.45, -0.05, -0.05);
      ear.rotation.y = s * 0.45;
      pivot.add(ear);
      part(sphere(0.72), SKIN, { parent: ear, scale: [1, 1.2, 0.12], outline: 1.03 });
      part(sphere(0.58), EAR_IN, { parent: ear, pos: [0, -0.02, 0.04], scale: [1, 1.2, 0.1], outline: 0 });
      part(new THREE.TorusGeometry(0.66, 0.025, 8, 64), GOLD, { parent: ear, pos: [0, 0, 0.06], scale: [1, 1.2, 1], outline: 0 });
      ears.push({ pivot, s });
    });

    // Eyes
    [-1, 1].forEach((s) => {
      part(sphere(0.09, 16), IVORY, { parent: head, pos: [s * 0.28, 3.85, 0.8], scale: [1.4, 0.8, 0.6], outline: 1.15 });
      part(sphere(0.05, 12), DARK, { parent: head, pos: [s * 0.28, 3.85, 0.85], outline: 0 });
    });

    // Tilak on the forehead: red vertical mark with three white lines (tripundra)
    part(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8), RED, { parent: head, pos: [0, 4.12, 0.75], rot: [-0.45, 0, 0], outline: 0 });
    [0, 1, 2].forEach((i) => part(new THREE.CapsuleGeometry(0.018, 0.3, 4, 8), IVORY, {
      parent: head, pos: [0, 4.02 + i * 0.07, 0.73 - i * 0.03], rot: [-0.45, 0, Math.PI / 2], outline: 0
    }));

    // Trunk — curving to Ganesha's left, toward the modaks
    const trunkPts: Vec3[] = [[0, 3.6, 0.6], [0, 3.25, 0.98], [0.02, 2.85, 1.15], [0.12, 2.5, 1.25], [0.38, 2.3, 1.28], [0.62, 2.36, 1.24], [0.76, 2.55, 1.18]];
    taperTube(trunkPts, 0.3, 0.07, SKIN, { parent: head });
    const trunkCurve = new THREE.CatmullRomCurve3(trunkPts.map((p) => new V3(...p)));
    for (let i = 1; i < 12; i++) { // ridges
      const u = 0.08 + i * 0.065, p = trunkCurve.getPointAt(u), t = trunkCurve.getTangentAt(u);
      const r = 0.3 + (0.07 - 0.3) * u;
      const ring = part(new THREE.TorusGeometry(r * 0.98, 0.012, 6, 24), SKIN_DARK, { parent: head, outline: 0 });
      ring.position.copy(p);
      ring.quaternion.setFromUnitVectors(new V3(0, 0, 1), t);
    }

    // Tusks: left whole, right broken (Ekadanta)
    taperTube([[0.3, 3.45, 0.7], [0.38, 3.25, 0.95], [0.43, 3.2, 1.15], [0.41, 3.28, 1.32]], 0.075, 0.022, IVORY, { parent: head });
    taperTube([[-0.3, 3.45, 0.7], [-0.36, 3.3, 0.86], [-0.39, 3.25, 0.95]], 0.075, 0.062, IVORY, { parent: head });

    // Mukuta (crown)
    const crown = new THREE.Group();
    head.add(crown);
    part(new THREE.CylinderGeometry(0.5, 0.56, 0.26, 32), GOLD, { parent: crown, pos: [0, 4.32, 0.18], outline: 1.03 });
    part(new THREE.CylinderGeometry(0.4, 0.49, 0.32, 32), GOLD, { parent: crown, pos: [0, 4.6, 0.16], outline: 1.03 });
    part(new THREE.CylinderGeometry(0.28, 0.39, 0.3, 32), GOLD, { parent: crown, pos: [0, 4.9, 0.14], outline: 1.03 });
    part(new THREE.ConeGeometry(0.28, 0.5, 32), GOLD, { parent: crown, pos: [0, 5.3, 0.12], outline: 1.03 });
    part(sphere(0.09, 16), GOLD, { parent: crown, pos: [0, 5.6, 0.12], outline: 1.1 });
    part(new THREE.ConeGeometry(0.05, 0.18, 12), GOLD, { parent: crown, pos: [0, 5.75, 0.12], outline: 0 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      part(sphere(0.055, 12), i % 3 ? RED : GREEN, { parent: crown, pos: [Math.sin(a) * 0.54, 4.32, 0.18 + Math.cos(a) * 0.54], outline: 0 });
      part(sphere(0.04, 10), i % 2 ? RED : 0x2a6fd6, { parent: crown, pos: [Math.sin(a) * 0.42, 4.68, 0.16 + Math.cos(a) * 0.42], outline: 0 });
    }
    part(sphere(0.12, 16), RED, { parent: crown, pos: [0, 4.6, 0.62], scale: [1, 1.3, 0.6], outline: 1.1 }); // front jewel
    // crown points (kirita spikes) around the band
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.45;
      const c = part(new THREE.ConeGeometry(0.08, 0.28, 4), GOLD, {
        parent: crown, pos: [Math.sin(a) * 0.5, 4.55, 0.18 + Math.cos(a) * 0.5], outline: 1.06
      });
      c.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3);
    }

    // ---------- Mushika, the mouse ----------
    const mouse = new THREE.Group();
    mouse.position.set(1.1, 0, 2.15);
    mouse.rotation.y = -0.5;
    scene.add(mouse);
    const GREY = 0x8e8a96;
    part(sphere(0.24), GREY, { parent: mouse, pos: [0, 0.22, 0], scale: [0.9, 0.85, 1.3], outline: 1.05 });
    part(new THREE.ConeGeometry(0.17, 0.35, 16), GREY, { parent: mouse, pos: [0, 0.3, 0.42], rot: [Math.PI / 2, 0, 0], outline: 1.06 });
    part(sphere(0.035, 10), PINK, { parent: mouse, pos: [0, 0.3, 0.6], outline: 0 });
    [-1, 1].forEach((s) => {
      part(sphere(0.08, 16), PINK, { parent: mouse, pos: [s * 0.12, 0.45, 0.28], scale: [1, 1, 0.3], outline: 1.1 });
      part(sphere(0.025, 8), DARK, { parent: mouse, pos: [s * 0.08, 0.36, 0.45], outline: 0 });
    });
    taperTube([[0, 0.18, -0.3], [0.1, 0.1, -0.55], [-0.05, 0.06, -0.75], [0.05, 0.12, -0.9]], 0.03, 0.012, PINK, { parent: mouse });
    modak(mouse, [0.05, 0.02, 0.72]);

    // ---------- Diyas (oil lamps) ----------
    const flames: { flame: THREE.Mesh; light: THREE.PointLight; seed: number }[] = [];
    [-1, 1].forEach((s) => {
      const d = new THREE.Group();
      d.position.set(s * 2.3, 0, 1.3);
      scene.add(d);
      part(new THREE.SphereGeometry(0.25, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xa0522d, { parent: d, pos: [0, 0.2, 0], scale: [1, 0.7, 1], outline: 1.04 }).material.side = THREE.DoubleSide;
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffd36b }));
      flame.position.set(0, 0.3, 0);
      flame.scale.set(1, 2, 1);
      d.add(flame);
      const light = new THREE.PointLight(0xff9a3c, 4, 7, 1.5);
      light.position.set(0, 0.5, 0);
      d.add(light);
      flames.push({ flame, light, seed: s * 7 });
    });

    // ---------- Click: flower-petal shower and mantra ----------
    const petals: THREE.Mesh[] = [];
    const petalGeo = new THREE.CircleGeometry(0.07, 8);
    const petalMats = [MARIGOLD, MARIGOLD2, PINK, 0xffffff, RED].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    function shower() {
      for (let i = 0; i < 160; i++) {
        const p = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 2.6;
        p.position.set(Math.cos(a) * r, 6.5 + Math.random() * 3, Math.sin(a) * r + 0.4);
        p.userData = { vy: 0.8 + Math.random() * 0.8, spin: new V3(Math.random(), Math.random(), Math.random()).multiplyScalar(4), phase: Math.random() * 6 };
        p.scale.y = 1.6;
        scene.add(p);
        petals.push(p);
      }
      chant();
    }

    return {
      pickables: [god, mouse],
      onPick: shower,
      update(t, dt) {
        ears.forEach(({ pivot, s }) => (pivot.rotation.y = s * Math.sin(t * 1.4) * 0.12));
        halo.rotation.z = t * 0.08;
        mouse.position.y = Math.abs(Math.sin(t * 3)) * 0.02;
        flames.forEach(({ flame, light, seed }) => {
          const f = 1 + Math.sin(t * 13 + seed) * 0.08 + Math.sin(t * 29 + seed * 2) * 0.05;
          flame.scale.set(f, 2 * f, f);
          light.intensity = 4 * f;
        });

        for (let i = petals.length - 1; i >= 0; i--) {
          const p = petals[i], u = p.userData;
          p.position.y -= u.vy * dt;
          p.position.x += Math.sin(t * 2 + u.phase) * 0.4 * dt;
          p.rotation.x += u.spin.x * dt; p.rotation.y += u.spin.y * dt; p.rotation.z += u.spin.z * dt;
          if (p.position.y < 0.02) { scene.remove(p); petals.splice(i, 1); }
        }
      },
    };
  },
};

export default ganesha;
