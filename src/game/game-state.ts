import * as THREE from 'three';
import type { GameState as IGameState } from '@/types/game';

export class GameState implements IGameState {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  spotLight: THREE.SpotLight;
  jumper: THREE.Group | null = null;
  objCount = 0;
  score = 0;
  jumpState = false;
  speedState = false;
  cameraState = false;
  downState = false;
  mouseState = true;
  jumpFailId = -1;

  // Camera tracking
  private cameraPosition = { x: -40, y: 40, z: -40 };
  private cameraLookAt = { x: 0, y: 0, z: 0 };
  private signCameraPosition = { x: -40, z: -40 };
  private signCameraLookAt = { x: 0, z: 0 };

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.spotLight = new THREE.SpotLight(0xffffff, 0.8);
    
    this.initializeCamera();
    this.initializeRenderer();
    this.initializeLight();
  }

  private initializeCamera(): void {
    this.camera.position.set(this.cameraPosition.x, this.cameraPosition.y, this.cameraPosition.z);
    this.camera.lookAt(this.cameraLookAt.x, this.cameraLookAt.y, this.cameraLookAt.z);
  }

  private initializeRenderer(): void {
    this.renderer.setClearColor(new THREE.Color(0xffffff));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
  }

  private initializeLight(): void {
    this.spotLight.position.set(70, 50, 20);
    this.spotLight.angle = Math.PI / 3; // 60 degrees in radians
    this.spotLight.castShadow = true;
  }

  reset(): void {
    this.objCount = 0;
    this.score = 0;
    this.jumpState = false;
    this.speedState = false;
    this.cameraState = false;
    this.downState = false;
    this.mouseState = true;
    this.jumpFailId = -1;
    
    // Reset camera positions
    this.cameraPosition = { x: -40, y: 40, z: -40 };
    this.cameraLookAt = { x: 0, y: 0, z: 0 };
    this.signCameraPosition = { x: -40, z: -40 };
    this.signCameraLookAt = { x: 0, z: 0 };
    
    this.initializeCamera();
  }

  updateCameraPosition(currXORZ: number, currScale: number): void {
    if (!this.cameraState) return;

    const moveDistance = 9.9 * (1 + currScale);
    
    if (currXORZ < 5) {
      // X-axis movement
      if (this.cameraPosition.x - this.signCameraPosition.x <= moveDistance) {
        this.cameraPosition.x += 0.1;
        this.cameraLookAt.x += 0.1;
        this.camera.position.x = this.cameraPosition.x;
        this.camera.lookAt(this.cameraLookAt.x, this.cameraLookAt.y, this.cameraLookAt.z);
      } else {
        this.cameraState = false;
        this.signCameraPosition.x = this.cameraPosition.x;
        this.signCameraPosition.z = this.cameraPosition.z;
        this.signCameraLookAt.x = this.cameraLookAt.x;
        this.signCameraLookAt.z = this.cameraLookAt.z;
      }
    } else {
      // Z-axis movement
      if (this.cameraPosition.z - this.signCameraPosition.z <= moveDistance * 0.55) {
        this.cameraPosition.z += 0.1;
        this.cameraLookAt.z += 0.1;
        this.camera.position.z = this.cameraPosition.z;
        this.camera.lookAt(this.cameraLookAt.x, this.cameraLookAt.y, this.cameraLookAt.z);
      } else {
        this.cameraState = false;
        this.signCameraPosition.x = this.cameraPosition.x;
        this.signCameraPosition.z = this.cameraPosition.z;
        this.signCameraLookAt.x = this.cameraLookAt.x;
        this.signCameraLookAt.z = this.cameraLookAt.z;
      }
    }
  }

  getCameraPosition(): { x: number; y: number; z: number } {
    return { ...this.cameraPosition };
  }

  getCameraLookAt(): { x: number; y: number; z: number } {
    return { ...this.cameraLookAt };
  }

  resize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}