import * as THREE from 'three';
import type { ModelDefinition } from '../../lib/types';
import { buildBody } from './body';
import { buildHead } from './head';
import { C, createKit } from './kit';
import { buildFloor, buildHalo, buildLamps, buildMouse, buildThrone } from './scenery';

const V3 = THREE.Vector3;
const { MARIGOLD, MARIGOLD2, PINK, RED } = C;

const ganesha: ModelDefinition = {
  background: 0x2a0f22,
  fog: { near: 16, far: 34 },
  camera: { position: [2.5, 3.6, 9.5], target: [0, 2.6, 0] },
  mantra: { text: 'ॐ गं गणपतये नमः' },

  build({ scene, chant }) {
    // ---------- Lights ----------
    scene.add(new THREE.HemisphereLight(0xfff1dd, 0x4a1c38, 1.05));
    const sun = new THREE.DirectionalLight(0xfff0d8, 1.7);
    sun.position.set(5, 9, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3 });
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xff8a50, 1.2);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    // ---------- The scene ----------
    const god = new THREE.Group();
    scene.add(god);
    const kit = createKit(god);
    buildFloor(kit, scene);
    buildThrone(kit, god);
    const halo = buildHalo(kit, god);
    const { hood } = buildBody(kit, god);
    const { ears } = buildHead(kit, god);
    const { mouse, head: mouseHead } = buildMouse(kit, scene);
    const flames = buildLamps(kit, scene);

    // Motes of light drifting in the dark
    const motes = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      const a = Math.random() * Math.PI * 2, r = 3.5 + Math.random() * 7;
      motes.set([Math.cos(a) * r, 0.5 + Math.random() * 8, Math.sin(a) * r], i * 3);
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motes, 3));
    const dots = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0xffc46b, size: 0.045, transparent: true, opacity: 0.8 }));
    scene.add(dots);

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
        halo.rotation.z = t * 0.06;
        dots.rotation.y = t * 0.02;
        hood.rotation.y = Math.sin(t * 1.2) * 0.18;
        mouseHead.position.y = Math.sin(t * 6) * 0.004;
        mouse.position.y = Math.abs(Math.sin(t * 3)) * 0.02;
        flames.forEach(({ flame, light, seed }) => {
          const f = 1 + Math.sin(t * 13 + seed) * 0.08 + Math.sin(t * 29 + seed * 2) * 0.05;
          flame.scale.set(1, f * f, 1);
          if (light) light.intensity = 3 * f;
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
