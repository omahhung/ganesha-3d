import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ModelDefinition, ViewerContext } from './types';

/**
 * Shared viewer: renderer, camera, orbit controls, HUD buttons, click picking,
 * caption flash, resize and the animation loop. The model only builds its scene.
 * Expects the elements rendered by ViewerLayout.astro.
 */
export function startViewer(def: ModelDefinition) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(def.background);
  if (def.fog) scene.fog = new THREE.Fog(def.background, def.fog.near, def.fog.far);

  const cam = def.camera;
  const HOME_POS = new THREE.Vector3(...cam.position);
  const HOME_TARGET = new THREE.Vector3(...cam.target);
  const camera = new THREE.PerspectiveCamera(cam.fov ?? 42, innerWidth / innerHeight, 0.1, 100);
  camera.position.copy(HOME_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = cam.minDistance ?? 3;
  controls.maxDistance = cam.maxDistance ?? 20;
  controls.maxPolarAngle = cam.maxPolarAngle ?? Math.PI * 0.49;
  controls.autoRotateSpeed = 1.5;
  controls.update();

  // ---------- Caption flash ----------
  const caption = document.getElementById('caption')!;
  let captionTimer: ReturnType<typeof setTimeout> | undefined;
  function flash(text: string, ms = 2500) {
    caption.textContent = text;
    caption.style.opacity = '1';
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => (caption.style.opacity = '0'), ms);
  }

  const ctx: ViewerContext = { scene, camera, controls, renderer, flash };
  const model = def.build(ctx);

  // ---------- HUD buttons ----------
  const $ = (id: string) => document.getElementById(id)!;
  const spinBtn = $('spin');
  spinBtn.onclick = () => {
    controls.autoRotate = !controls.autoRotate;
    spinBtn.setAttribute('aria-pressed', String(controls.autoRotate));
  };
  function zoom(factor: number) {
    const offset = camera.position.clone().sub(controls.target);
    const dist = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(dist));
  }
  $('zoomIn').onclick = () => zoom(0.8);
  $('zoomOut').onclick = () => zoom(1.25);
  $('reset').onclick = () => {
    camera.position.copy(HOME_POS);
    controls.target.copy(HOME_TARGET);
  };

  // ---------- Click picking (ignores drags) ----------
  if (model.onPick && model.pickables?.length) {
    const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
    let downAt: [number, number] | null = null;
    renderer.domElement.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
    renderer.domElement.addEventListener('pointerup', (e) => {
      if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
      pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObjects(model.pickables!, true).length) model.onPick!();
    });
  }

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  // ---------- Loop ----------
  const timer = new THREE.Timer();
  timer.connect(document); // pause time while the tab is hidden
  renderer.setAnimationLoop((timestamp) => {
    timer.update(timestamp);
    const dt = Math.min(timer.getDelta(), 0.05);
    model.update?.(timer.getElapsed(), dt);
    controls.update();
    renderer.render(scene, camera);
  });
}
