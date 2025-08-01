import type { Scene, PerspectiveCamera, WebGLRenderer, SpotLight, Group, Mesh, Vector3 } from 'three';

export interface GameState {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  spotLight: SpotLight;
  jumper: Group | null;
  objCount: number;
  score: number;
  jumpState: boolean;
  speedState: boolean;
  cameraState: boolean;
  downState: boolean;
  mouseState: boolean;
  jumpFailId: number;
}

export interface CameraPosition {
  x: number;
  y: number;
  z: number;
}

export interface GameConfig {
  cameraPosition: CameraPosition;
  cameraLookAt: CameraPosition;
  spotLightPosition: CameraPosition;
  modelNames: string[];
  textureNames: string[];
}

export interface GameObject {
  mesh: Mesh;
  scale: number;
  position: Vector3;
}

export interface JumpResult {
  success: boolean;
  perfect: boolean;
  reason?: string;
}

export interface ParticleSystem {
  sprites: Group;
  centersprites: Group;
}

export type Direction = 'x' | 'z';

export type JumpFailType = 'x-over' | 'x-under' | 'z-over' | 'z-under';