import * as THREE from 'three';
import { createToonKit } from '../../lib/toon';
import type { ModelDefinition, Vec3 } from '../../lib/types';

const V3 = THREE.Vector3;

// ---------- Colors ----------
const SKIN = 0x7aa6e6, SKIN_DARK = 0x5a86cc, THROAT = 0x2c4a9c, HAIR = 0x2a1c18, LIP = 0xb04a6a,
      DARK = 0x10131f, ASH = 0xf4f1ea, RUDRAKSHA = 0x7a3f1d, GOLD = 0xf2b632, TIGER = 0xe8902a,
      STRIPE = 0x2a1608, ROCK = 0x6f7590, ROCK_DARK = 0x565b75, SNAKE = 0x3d7a4a, SNAKE_L = 0x58a067,
      STEEL = 0xc2c7d4, MOON = 0xfff3c4, GANGA = 0x8fd3ff, NANDI = 0xf2eee6, HORN = 0x4a4040,
      CLOTH = 0xb8202c, SNOW = 0xdfe6f2, MOUNTAIN = 0x4a5578, BILVA = 0x5aa040;

const BG = 0x101935;

const shiva: ModelDefinition = {
  background: BG,
  fog: { near: 16, far: 34 },
  camera: { position: [2.5, 3.4, 9.5], target: [0, 2.4, 0] },

  build({ scene, flash }) {
    // ---------- Night on Kailash: lights, snow, mountains, stars ----------
    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x2b3355, 1.3));
    const moonLight = new THREE.DirectionalLight(0xeef2ff, 1.8);
    moonLight.position.set(4, 10, 8);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    Object.assign(moonLight.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3 });
    scene.add(moonLight);
    const rim = new THREE.DirectionalLight(0x9ab8ff, 0.9);
    rim.position.set(-5, 5, -6);
    scene.add(rim);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshToonMaterial({ color: SNOW }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backdrop = new THREE.Group();
    scene.add(backdrop);
    const bg = createToonKit(backdrop);
    // Kailash (the four-sided peak) in the middle, other peaks around it
    ([[-10, -14, 5, 9, 6], [0, -18, 6, 13, 4], [10, -15, 5.5, 10, 6], [-17, -8, 4, 7, 6], [17, -9, 4, 7.5, 6]] as const)
      .forEach(([x, z, r, h, sides]) => {
        bg.part(new THREE.ConeGeometry(r, h, sides), MOUNTAIN, { pos: [x, h / 2, z], rot: [0, 0.4, 0], outline: 0 });
        bg.part(new THREE.ConeGeometry(r * 0.38, h * 0.38, sides), SNOW, { pos: [x, h * 0.81 + 0.02, z], rot: [0, 0.4, 0], outline: 0 });
      });

    const starPos: number[] = [];
    for (let i = 0; i < 500; i++) {
      const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.3;
      starPos.push(Math.cos(a) * Math.cos(e) * 45, Math.sin(e) * 45, Math.sin(a) * Math.cos(e) * 45);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, fog: false })));

    // Gentle snowfall
    const SNOW_N = 500, snowPos = new Float32Array(SNOW_N * 3);
    for (let i = 0; i < SNOW_N; i++) snowPos.set([(Math.random() - 0.5) * 22, Math.random() * 12, (Math.random() - 0.5) * 22], i * 3);
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07 })));

    // ---------- Kit ----------
    const god = new THREE.Group();
    scene.add(god);
    const { sphere, part, limb, taperTube } = createToonKit(god, { outlineColor: 0x0d1030, accent: GOLD });

    /** Ring of rudraksha beads placed at fraction f along a→b (bracelets, armlets). */
    function beads(a: Vec3, b: Vec3, f: number, r: number, n = 12, parent: THREE.Object3D = god) {
      const A = new V3(...a), B = new V3(...b);
      const g = new THREE.Group();
      g.position.copy(A.clone().lerp(B, f));
      g.quaternion.setFromUnitVectors(new V3(0, 0, 1), B.sub(A).normalize());
      parent.add(g);
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        part(sphere(0.035, 8), RUDRAKSHA, { parent: g, pos: [Math.cos(t) * r, Math.sin(t) * r, 0], outline: 0 });
      }
    }

    // ---------- Rock seat with tiger skin ----------
    part(new THREE.CylinderGeometry(1.45, 1.75, 0.8, 7), ROCK, { pos: [0, 0.4, 0], outline: 1.02 });
    ([[1.7, 0.2, 0.9, 0.35], [-1.6, 0.15, 1.1, 0.3], [-1.3, 0.2, -1.2, 0.45], [1.4, 0.25, -1.1, 0.4]] as const)
      .forEach(([x, y, z, r]) => part(new THREE.DodecahedronGeometry(r), ROCK_DARK, { pos: [x, y, z], rot: [x, z, 0], outline: 1.05 }));

    part(new THREE.CylinderGeometry(1.55, 1.55, 0.06, 40), TIGER, { pos: [0, 0.83, 0], scale: [1, 1, 0.95], outline: 1.02 });
    const flap = new THREE.Group();
    flap.position.set(0, 0.6, 1.62);
    flap.rotation.x = -0.36;
    god.add(flap);
    part(new THREE.BoxGeometry(1.1, 0.55, 0.05), TIGER, { parent: flap, outline: 1.03 });
    [-0.35, -0.12, 0.12, 0.35].forEach((x, i) =>
      part(new THREE.CapsuleGeometry(0.025, 0.25 + (i % 2) * 0.1, 4, 8), STRIPE, { parent: flap, pos: [x, 0.02, 0.03], rot: [0, 0, 0.15 * (i - 1.5)], outline: 0 }));
    [-1, 1].forEach((s) => part(new THREE.CapsuleGeometry(0.07, 0.3, 4, 8), TIGER, { parent: flap, pos: [s * 0.62, -0.25, 0.02], rot: [0, 0, s * 0.3], outline: 1.08 })); // paws
    for (let i = 0; i < 9; i++) { // stripes on the seat, toward the visible rim
      const a = -1.2 + (i / 8) * 2.4, r = 1.25 + (i % 2) * 0.12;
      part(new THREE.CapsuleGeometry(0.025, 0.22, 4, 8), STRIPE, { pos: [Math.sin(a) * r, 0.865, Math.cos(a) * r], rot: [Math.PI / 2, 0, -a], outline: 0 });
    }

    // ---------- Body (padmasana) ----------
    const hips = part(sphere(0.7), TIGER, { pos: [0, 1.15, 0.05], scale: [1.15, 0.5, 0.95], outline: 1.03 }); // tiger-skin wrap
    [-0.9, -0.45, 0, 0.45, 0.9, 2.4, 3.9].forEach((a) => { // stripes on the wrap
      const g = new THREE.Group();
      g.rotation.y = a;
      hips.add(g);
      part(new THREE.CapsuleGeometry(0.03, 0.3, 4, 8), STRIPE, { parent: g, pos: [0, 0.1, 0.975], scale: [1, 1, 0.3], outline: 0 });
    });

    // Legs: each foot rests sole-up on the opposite thigh
    ([[1, 1.2, 0.68], [-1, 1.06, 0.86]] as const).forEach(([s, ankleY, ankleZ]) => {
      const hip: Vec3 = [s * 0.45, 1.05, 0.15], knee: Vec3 = [s * 1.05, 0.98, 0.75], ankle: Vec3 = [-s * 0.45, ankleY, ankleZ];
      limb(hip, knee, 0.25, SKIN);
      limb(knee, ankle, 0.19, SKIN);
      part(sphere(0.17), SKIN, { pos: [-s * 0.72, ankleY + 0.04, ankleZ - 0.18], scale: [0.75, 0.5, 1.35], rot: [0, s * 0.7, 0], outline: 1.06 });
      beads(knee, ankle, 0.82, 0.21, 14);
    });

    part(sphere(0.55), SKIN, { pos: [0, 1.65, 0.12], scale: [1.05, 1.0, 0.85], outline: 1.03 });  // abdomen
    part(sphere(0.04, 10), SKIN_DARK, { pos: [0, 1.6, 0.58], outline: 0 });                         // navel
    const chest = part(sphere(0.68), SKIN, { pos: [0, 2.25, 0.05], scale: [1.25, 0.95, 0.78], outline: 1.03 });
    part(new THREE.CylinderGeometry(0.17, 0.19, 0.42, 20), THROAT, { pos: [0, 2.85, 0], outline: 1.06 }); // Neelakantha

    // Arms resting on the knees in chin mudra
    [-1, 1].forEach((s) => {
      const S: Vec3 = [s * 0.82, 2.48, 0], E: Vec3 = [s * 1.2, 1.78, 0.2], H: Vec3 = [s * 1.1, 1.2, 0.72];
      part(sphere(0.25), SKIN, { pos: S, outline: 1.04 });
      limb(S, E, 0.155, SKIN);
      limb(E, H, 0.13, SKIN);
      beads(S, E, 0.4, 0.17, 12);
      beads(E, H, 0.85, 0.15, 11);
      part(sphere(0.13), SKIN, { pos: [s * 1.08, 1.12, 0.8], scale: [1, 0.55, 1.25], outline: 1.06 }); // palm up
      part(new THREE.TorusGeometry(0.045, 0.02, 6, 16), SKIN, { pos: [s * 1.08, 1.17, 0.96], rot: [Math.PI / 2, 0, 0], outline: 1.15 }); // index + thumb circle
    });

    // Rudraksha mala
    const mala = new THREE.CatmullRomCurve3(([
      [-0.32, 2.78, 0.22], [-0.45, 2.38, 0.52], [0, 1.98, 0.7], [0.45, 2.38, 0.52], [0.32, 2.78, 0.22], [0, 2.92, -0.24]
    ] as Vec3[]).map((p) => new V3(...p)), true);
    for (let i = 0; i < 44; i++) part(sphere(0.042, 10), RUDRAKSHA, { pos: mala.getPointAt(i / 44).toArray(), outline: 0 });
    part(sphere(0.07, 12), RUDRAKSHA, { pos: [0, 1.93, 0.72], outline: 1.1 }); // meru bead

    // ---------- Head ----------
    const head = new THREE.Group();
    god.add(head);
    const HC = new V3(0, 3.28, 0.05), HR = new V3(0.37, 0.4536, 0.399);
    part(sphere(0.42), SKIN, { parent: head, pos: HC.toArray(), scale: [0.88, 1.08, 0.95], outline: 1.03 });
    /** A point on the face surface (ellipsoid), nudged out by `out`. */
    const face = (x: number, y: number, out = 0.01): Vec3 => {
      const k = 1 - (x / HR.x) ** 2 - ((y - HC.y) / HR.y) ** 2;
      return [x, y, HC.z + HR.z * Math.sqrt(Math.max(k, 0)) + out];
    };

    // Closed, meditating eyes and brows
    [-1, 1].forEach((s) => {
      part(new THREE.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), DARK, { parent: head, pos: face(s * 0.14, 3.31, -0.005), rot: [-0.15, s * 0.3, Math.PI], outline: 0 });
      part(new THREE.TorusGeometry(0.08, 0.014, 6, 16, Math.PI), HAIR, { parent: head, pos: face(s * 0.14, 3.37, -0.015), rot: [-0.2, s * 0.3, 0], scale: [1, 0.45, 1], outline: 0 });
      part(sphere(0.09, 16), SKIN, { parent: head, pos: [s * 0.36, 3.28, 0.06], scale: [0.45, 1, 0.7], outline: 1.08 }); // ear
      part(new THREE.TorusGeometry(0.07, 0.018, 8, 24), GOLD, { parent: head, pos: [s * 0.38, 3.12, 0.08], rot: [0, Math.PI / 2, 0], outline: 0 }); // kundala
    });
    part(sphere(0.04, 12), SKIN, { parent: head, pos: face(0, 3.235, -0.015), scale: [0.8, 1, 0.9], outline: 1.1 });                         // nose
    part(sphere(0.05, 12), LIP, { parent: head, pos: face(0, 3.13, -0.02), scale: [1.6, 0.5, 0.6], outline: 0 });   // lips

    // Tripundra (three lines of sacred ash) and the third eye
    [3.44, 3.485, 3.53].forEach((y) => {
      const pts: Vec3[] = [];
      for (let x = -0.18; x <= 0.181; x += 0.06) pts.push(face(x, y));
      taperTube(pts, 0.014, 0.014, ASH, { parent: head, cap: false, outline: false });
    });
    const thirdEyeMat = new THREE.MeshToonMaterial({ color: 0xd02a2a, emissive: 0xff5a1a, emissiveIntensity: 0 });
    const thirdEye = new THREE.Mesh(sphere(0.045, 16), thirdEyeMat);
    thirdEye.position.set(...face(0, 3.485, 0.0));
    thirdEye.scale.set(0.55, 1.4, 0.4);
    thirdEye.rotation.x = -0.45;
    head.add(thirdEye);
    const eyeGlow = new THREE.PointLight(0xff6a2a, 0, 0.8, 2);
    eyeGlow.position.set(...face(0, 3.485, 0.25));
    head.add(eyeGlow);

    // ---------- Jata (matted hair), crescent moon and the Ganga ----------
    part(sphere(0.44), HAIR, { parent: head, pos: [0, 3.33, -0.02], scale: [0.92, 1.06, 0.92], outline: 1.03 });
    part(new THREE.TorusGeometry(0.2, 0.1, 12, 32), HAIR, { parent: head, pos: [0, 3.85, -0.02], rot: [Math.PI / 2, 0, 0], outline: 1.04 });
    part(sphere(0.2), HAIR, { parent: head, pos: [0, 4.04, -0.02], scale: [1, 1.3, 1], outline: 1.04 });
    part(new THREE.TorusGeometry(0.13, 0.07, 10, 24), HAIR, { parent: head, pos: [0, 4.17, -0.02], rot: [Math.PI / 2, 0, 0], outline: 1.04 });
    part(sphere(0.12), HAIR, { parent: head, pos: [0, 4.32, -0.02], outline: 1.06 });
    for (let i = 0; i < 16; i++) { // band of rudraksha around the bun
      const a = (i / 16) * Math.PI * 2;
      part(sphere(0.04, 8), RUDRAKSHA, { parent: head, pos: [Math.sin(a) * 0.3, 3.84, -0.02 + Math.cos(a) * 0.3], outline: 0 });
    }
    // Locks down the back, and two over the shoulders
    [-0.3, -0.15, 0, 0.15, 0.3].forEach((x) =>
      taperTube([[x, 3.6, -0.25], [x * 1.4, 3.2, -0.42], [x * 2, 2.7, -0.48], [x * 2.3, 2.25, -0.4]], 0.075, 0.035, HAIR, { parent: head }));
    [-1, 1].forEach((s) =>
      taperTube([[s * 0.3, 3.25, -0.15], [s * 0.48, 3.0, 0.0], [s * 0.62, 2.7, 0.25], [s * 0.62, 2.35, 0.42]], 0.07, 0.035, HAIR, { parent: head }));

    const moon = part(new THREE.TorusGeometry(0.18, 0.04, 8, 28, Math.PI * 1.1), MOON, { parent: head, pos: [0.27, 4.0, 0.12], rot: [0, -0.3, 0.9], outline: 1.15 });
    (moon as THREE.Mesh).material = new THREE.MeshBasicMaterial({ color: MOON }); // glows softly

    const gangaPts: Vec3[] = [[0, 4.38, -0.02], [0.05, 4.6, 0.02], [0.22, 4.72, 0.08], [0.4, 4.6, 0.12]];
    taperTube(gangaPts, 0.05, 0.022, GANGA, { parent: head });
    const drops: { m: THREE.Mesh; phase: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(sphere(0.022, 8), new THREE.MeshBasicMaterial({ color: GANGA }));
      head.add(m);
      drops.push({ m, phase: i / 10 });
    }

    // ---------- Vasuki around the neck ----------
    const snake = new THREE.Group();
    head.add(snake);
    part(new THREE.TorusGeometry(0.25, 0.06, 10, 40), SNAKE, { parent: snake, pos: [0, 2.76, 0], rot: [Math.PI / 2 - 0.15, 0, 0], outline: 1.08 });
    taperTube([[-0.22, 2.8, 0.14], [-0.45, 2.95, 0.22], [-0.56, 3.2, 0.26], [-0.56, 3.38, 0.27]], 0.06, 0.055, SNAKE, { parent: snake, cap: false });
    const hood = new THREE.Group();
    hood.position.set(-0.56, 3.46, 0.28);
    snake.add(hood);
    part(sphere(0.15), SNAKE, { parent: hood, scale: [1.3, 1.1, 0.45], outline: 1.08 });
    part(sphere(0.08), SNAKE_L, { parent: hood, pos: [0, -0.01, 0.04], scale: [1, 1.1, 0.6], outline: 0 });
    [-1, 1].forEach((s) => part(sphere(0.018, 8), 0xffe066, { parent: hood, pos: [s * 0.045, 0.03, 0.07], outline: 0 }));

    // ---------- Trishula with the damaru ----------
    const trishula = new THREE.Group();
    trishula.position.set(1.95, 0, -0.45);
    scene.add(trishula);
    part(new THREE.DodecahedronGeometry(0.35), ROCK_DARK, { parent: trishula, pos: [0, 0.15, 0], outline: 1.05 });
    part(new THREE.CylinderGeometry(0.04, 0.045, 4.6, 12), STEEL, { parent: trishula, pos: [0, 2.3, 0], outline: 1.12 });
    part(sphere(0.08, 16), STEEL, { parent: trishula, pos: [0, 4.6, 0], outline: 1.1 });
    taperTube([[0, 4.6, 0], [0, 4.95, 0], [0, 5.25, 0]], 0.055, 0.008, STEEL, { parent: trishula });
    [-1, 1].forEach((s) =>
      taperTube([[0, 4.62, 0], [s * 0.22, 4.66, 0], [s * 0.3, 4.85, 0], [s * 0.27, 5.05, 0]], 0.045, 0.008, STEEL, { parent: trishula }));
    part(new THREE.TorusGeometry(0.06, 0.02, 6, 16), CLOTH, { parent: trishula, pos: [0, 4.3, 0], rot: [Math.PI / 2, 0, 0], outline: 0 });
    const damaru = new THREE.Group();
    damaru.position.set(0, 4.28, 0);
    trishula.add(damaru);
    const drum = new THREE.Group();
    drum.position.set(0.16, -0.25, 0.04);
    damaru.add(drum);
    part(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), CLOTH, { parent: damaru, pos: [0.08, -0.1, 0.02], rot: [0, 0, 0.6], outline: 0 }); // cord
    part(new THREE.ConeGeometry(0.12, 0.15, 20), 0x9a5a2a, { parent: drum, pos: [0, -0.075, 0], outline: 1.06 });
    part(new THREE.ConeGeometry(0.12, 0.15, 20), 0x9a5a2a, { parent: drum, pos: [0, 0.075, 0], rot: [Math.PI, 0, 0], outline: 1.06 });
    part(new THREE.TorusGeometry(0.03, 0.012, 6, 12), CLOTH, { parent: drum, rot: [Math.PI / 2, 0, 0], outline: 0 });

    // ---------- Nandi, the bull, gazing at Shiva ----------
    const nandi = new THREE.Group();
    nandi.position.set(-2.1, 0, 2.3);
    nandi.rotation.y = Math.atan2(2.1, -2.3);
    scene.add(nandi);
    const n = (geo: THREE.BufferGeometry, color: number, opts: Parameters<typeof part>[2] = {}) => part(geo, color, { parent: nandi, ...opts });
    n(sphere(0.5), NANDI, { pos: [0, 0.42, 0], scale: [0.9, 0.78, 1.45] });                        // body
    n(sphere(0.5), CLOTH, { pos: [0, 0.55, -0.05], scale: [0.95, 0.55, 0.85], outline: 1.02 });       // blanket
    n(new THREE.TorusGeometry(0.47, 0.03, 8, 40), GOLD, { pos: [0, 0.52, -0.05], scale: [1, 0.9, 1], rot: [Math.PI / 2, 0, 0], outline: 0 });
    n(sphere(0.25), NANDI, { pos: [0, 0.82, 0.38], scale: [1, 0.8, 1.1] });                          // hump
    n(sphere(0.3), NANDI, { pos: [0, 0.68, 0.62] });                                                  // neck
    n(new THREE.TorusGeometry(0.26, 0.035, 8, 32), GOLD, { pos: [0, 0.62, 0.72], rot: [Math.PI / 2 - 0.7, 0, 0], outline: 0 });
    n(sphere(0.07, 12), GOLD, { pos: [0, 0.42, 0.9], scale: [1, 1.2, 1], outline: 1.1 });          // bell
    [-1, 1].forEach((s) => {
      n(new THREE.CapsuleGeometry(0.1, 0.16, 4, 10), NANDI, { pos: [s * 0.3, 0.11, 0.62], rot: [Math.PI / 2, 0, s * 0.2] }); // tucked forelegs
      n(sphere(0.07, 12), HORN, { pos: [s * 0.3, 0.09, 0.78], outline: 1.08 });
      n(sphere(0.3), NANDI, { pos: [s * 0.38, 0.34, -0.42], scale: [0.45, 0.75, 0.85] });          // haunches
      n(sphere(0.08, 12), HORN, { pos: [s * 0.45, 0.08, -0.05], outline: 1.08 });
    });
    taperTube([[0.1, 0.4, -0.68], [0.3, 0.12, -0.85], [0.55, 0.06, -0.7]], 0.04, 0.03, NANDI, { parent: nandi });
    const nHead = new THREE.Group();
    nHead.position.set(0, 1.0, 0.82);
    nHead.rotation.x = -0.2;
    nHead.scale.setScalar(1.25);
    nandi.add(nHead);
    n(sphere(0.22), NANDI, { parent: nHead, pos: [0, 0, 0.08], scale: [0.85, 0.9, 1.25] });
    n(sphere(0.15), 0xd9c9c0, { parent: nHead, pos: [0, -0.08, 0.33], scale: [1, 0.8, 0.9] });
    [-1, 1].forEach((s) => {
      n(sphere(0.022, 8), DARK, { parent: nHead, pos: [s * 0.05, -0.07, 0.46], outline: 0 });
      n(sphere(0.03, 10), DARK, { parent: nHead, pos: [s * 0.15, 0.06, 0.2], outline: 0 });
      n(sphere(0.07, 12), NANDI, { parent: nHead, pos: [s * 0.24, 0.06, 0.02], scale: [1.6, 0.6, 0.5] });
      taperTube([[s * 0.1, 0.15, 0.02], [s * 0.22, 0.24, -0.02], [s * 0.27, 0.38, 0.04]], 0.045, 0.015, HORN, { parent: nHead });
    });
    n(new THREE.CapsuleGeometry(0.012, 0.12, 4, 8), CLOTH, { parent: nHead, pos: [0, 0.12, 0.26], rot: [-0.6, 0, 0], outline: 0 }); // tilak

    // ---------- Click: the third eye glows; datura and bilva fall ----------
    const petals: THREE.Mesh[] = [];
    const petalGeo = new THREE.CircleGeometry(0.07, 8);
    const petalMats = [0xffffff, BILVA, 0xf6f0d0, 0x3f8a32].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    let glowUntil = -1, now = 0;
    function onPick() {
      for (let i = 0; i < 150; i++) {
        const p = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 2.6;
        p.position.set(Math.cos(a) * r, 6.2 + Math.random() * 3, Math.sin(a) * r + 0.4);
        p.userData = { vy: 0.8 + Math.random() * 0.8, spin: new V3(Math.random(), Math.random(), Math.random()).multiplyScalar(4), phase: Math.random() * 6 };
        p.scale.y = i % 2 ? 1.6 : 1;
        scene.add(p);
        petals.push(p);
      }
      glowUntil = now + 2.5;
      flash('ॐ नमः शिवाय');
    }

    return {
      pickables: [god, nandi],
      onPick,
      update(t, dt) {
        now = t;
        // breathing
        chest.scale.set(1.25 * (1 + Math.sin(t * 1.1) * 0.012), 0.95 * (1 + Math.sin(t * 1.1) * 0.02), 0.78);
        hood.rotation.z = Math.sin(t * 1.3) * 0.12;
        hood.rotation.x = Math.sin(t * 0.9) * 0.06;
        damaru.rotation.z = Math.sin(t * 1.7) * 0.25;
        nHead.rotation.y = Math.sin(t * 0.5) * 0.05;

        // third eye
        const glow = THREE.MathUtils.clamp((glowUntil - t) / 0.6, 0, 1);
        thirdEyeMat.emissiveIntensity = glow * (1.6 + Math.sin(t * 20) * 0.3);
        eyeGlow.intensity = glow * 0.6;

        // the Ganga spilling from the jata
        const end = gangaPts[gangaPts.length - 1];
        drops.forEach((d) => {
          const u = (t * 0.6 + d.phase) % 1;
          d.m.position.set(end[0] + u * 0.25, end[1] - 2.2 * u * u + 0.1 * u, end[2] + u * 0.12);
          d.m.visible = u < 0.55;
        });

        // snowfall
        const pos = snowGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < SNOW_N; i++) {
          let y = pos.getY(i) - dt * (0.35 + (i % 7) * 0.05);
          if (y < 0) y += 12;
          pos.setY(i, y);
          pos.setX(i, pos.getX(i) + Math.sin(t + i) * dt * 0.1);
        }
        pos.needsUpdate = true;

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

export default shiva;
