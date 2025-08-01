import type { GameConfig } from '@/types/game';

export const GAME_CONFIG: GameConfig = {
  cameraPosition: {
    x: -40,
    y: 40,
    z: -40,
  },
  cameraLookAt: {
    x: 0,
    y: 0,
    z: 0,
  },
  spotLightPosition: {
    x: 70,
    y: 50,
    z: 20,
  },
  modelNames: [
    'cube.obj',
    'cylinder.obj',
    'desk.obj',
    'chair.obj',
    'webcube.obj',
  ],
  textureNames: [
    'mycube01.png',
    'mycube02.png',
    'mycube03.png',
    'mycube04.png',
    'mycylinder01.png',
    'mycylinder02.png',
    'mycylinder03.png',
    'desk.png',
    'chair.jpg',
    'webcube.png',
  ],
};

export const PHYSICS_CONFIG = {
  GRAVITY: 0.2,
  JUMP_HEIGHT: 11.5,
  JUMP_SPEED: 0.2,
  CAMERA_SPEED: 0.1,
  SCALE_MIN: 0.4,
  SCALE_MAX: 0.8,
  DISTANCE_MIN: 2,
  DISTANCE_MAX: 8,
};

export const SCENE_CONFIG = {
  PLANE_SIZE: 1500,
  PLANE_COLOR: 0xe799cc,
  AMBIENT_COLOR: 0xffffff,
  AMBIENT_INTENSITY: 0.4,
  SPOTLIGHT_COLOR: 0xffffff,
  SPOTLIGHT_INTENSITY: 0.8,
  SPOTLIGHT_ANGLE: 60,
};

export const GAME_SETTINGS = {
  ANIMATION_INTERVAL: 16.6,
  LOAD_DELAY: 150,
  SCENE_DELAY: 200,
  MAX_VISIBLE_OBJECTS: 6,
};