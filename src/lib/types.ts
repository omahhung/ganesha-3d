import type * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type Vec3 = [number, number, number];

/** What the viewer hands to a model when building it. */
export interface ViewerContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  renderer: THREE.WebGLRenderer;
  /** Briefly show a large caption over the scene. */
  flash(text: string, ms?: number): void;
  /** Show the model's mantra as a caption and play its recording, if any (unless muted). */
  chant(): void;
}

/** What a model returns once built. */
export interface ModelInstance {
  /** Objects that react to a click (raycast). */
  pickables?: THREE.Object3D[];
  onPick?(): void;
  /** Called every frame. t = elapsed seconds, dt = frame delta. */
  update?(t: number, dt: number): void;
}

export interface ModelDefinition {
  background: number;
  fog?: { near: number; far: number };
  camera: {
    position: Vec3;
    target: Vec3;
    fov?: number;
    minDistance?: number;
    maxDistance?: number;
    maxPolarAngle?: number;
  };
  /** Mantra shown (and played, if there is a recording) by ctx.chant(). */
  mantra?: {
    text: string;
    /** Recording URL: import it with `?url` from the model folder. */
    audio?: string;
  };
  build(ctx: ViewerContext): ModelInstance;
}
