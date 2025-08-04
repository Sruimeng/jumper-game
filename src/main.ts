import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { GameState } from '@/game/game-state';
import { ParticleSystem } from '@/utils/particle-system';
import { Logger } from '@/utils/logger';
import { GAME_CONFIG, SCENE_CONFIG, GAME_SETTINGS } from '@/constants/game-config';
import { EngineEffects } from '@/utils/engine-effects';

class JumperGame {
  private gameState: GameState;
  private particleSystem: ParticleSystem;
  private engineEffects: EngineEffects;
  private basicObjects: THREE.Group[] = [];
  private gameObjects: (THREE.Group | undefined)[] = [];
  private nextObjectPosition = new THREE.Vector3(0, 2, 0);
  private currScale = 0.5;
  private currObjId = 0;
  private currXORZ = 0;
  private currDistance = 5;
  private upAndDown = 1;
  private goSpeed = 0;

  constructor() {
    this.gameState = new GameState();
    this.particleSystem = new ParticleSystem(this.gameState.scene);
    this.engineEffects = new EngineEffects(this.gameState.scene);
    
    this.initializeScene();
    this.loadModels();
    this.setupEventListeners();
    this.startGameLoop();
  }

  private initializeScene(): void {
    // Setup plane with better material
    const planeGeometry = new THREE.PlaneGeometry(SCENE_CONFIG.PLANE_SIZE, SCENE_CONFIG.PLANE_SIZE);
    const planeMaterial = new THREE.MeshStandardMaterial({ 
      color: SCENE_CONFIG.PLANE_COLOR,
      roughness: 0.8,
      metalness: 0.2
    });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.rotation.x = -0.5 * Math.PI;
    plane.position.set(0, 0, 0);
    plane.receiveShadow = true;
    this.gameState.scene.add(plane);

    // Professional lighting setup
    // Main directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    this.gameState.scene.add(directionalLight);

    // Ambient light for overall illumination
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    this.gameState.scene.add(ambientLight);

    // Hemisphere light for natural lighting
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x080820, 0.6);
    this.gameState.scene.add(hemisphereLight);

    // Point lights for engine glow effects
    const engineLight1 = new THREE.PointLight(0x00ffff, 0.8, 50);
    engineLight1.position.set(-20, 5, -20);
    this.gameState.scene.add(engineLight1);

    const engineLight2 = new THREE.PointLight(0xff00ff, 0.6, 40);
    engineLight2.position.set(20, 8, 20);
    this.gameState.scene.add(engineLight2);

    // Enhanced spotlight for dramatic effect
    this.gameState.spotLight.intensity = 1.5;
    this.gameState.spotLight.angle = Math.PI / 4;
    this.gameState.spotLight.penumbra = 0.3;
    this.gameState.spotLight.decay = 2;
    this.gameState.spotLight.distance = 200;
    this.gameState.spotLight.color = new THREE.Color(0xffffff);
    this.gameState.spotLight.target = plane;
    this.gameState.scene.add(this.gameState.spotLight);

    // Rim light for edge definition
    const rimLight = new THREE.DirectionalLight(0x4488ff, 0.3);
    rimLight.position.set(-50, 20, -50);
    this.gameState.scene.add(rimLight);

    // Add renderer to DOM
    const container = document.getElementById('webgl-output');
    if (container) {
      container.appendChild(this.gameState.renderer.domElement);
    } else {
      document.body.appendChild(this.gameState.renderer.domElement);
    }
  }

  private loadModels(): void {
    // Initialize basic objects array
    this.basicObjects = new Array(GAME_CONFIG.modelNames.length);
    
    // Load all basic models
    for (let i = 0; i < GAME_CONFIG.modelNames.length; i++) {
      const modelName = GAME_CONFIG.modelNames[i]!;
      const textureName = GAME_CONFIG.textureNames[i]!;
      this.loadModel(i, modelName, textureName);
    }

    // Initialize scene after loading
    setTimeout(() => this.initializeGameScene(), GAME_SETTINGS.LOAD_DELAY);
    setTimeout(() => this.addInitialObjects(), GAME_SETTINGS.SCENE_DELAY);
  }

  private loadModel(id: number, modelName: string, textureName: string): void {
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(`assets/texture/${textureName}`, (texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      
      const material = new THREE.MeshPhongMaterial({ map: texture });
      
      const objLoader = new OBJLoader();
      objLoader.load(`assets/model/${modelName}`, (object: THREE.Group) => {
        object.traverse((child: THREE.Object3D) => {
          if (child instanceof THREE.Mesh) {
            child.material = material;
            child.geometry.computeVertexNormals();
            child.receiveShadow = true;
            child.castShadow = true;
          }
        });
        
        object.position.set(0, 5, 0);
        object.scale.set(1, 1, 1);
        this.basicObjects[id] = object.clone();
        Logger.log(`Loaded model ${modelName} with texture ${textureName}`);
      });
    });
  }

  private initializeGameScene(): void {
    // Add first cube
    const firstCube = this.basicObjects[0]?.clone();
    if (firstCube) {
      firstCube.scale.set(0.5, 0.4, 0.5);
      firstCube.position.set(0, 2.0, 0);
      this.gameState.scene.add(firstCube);
    }

    // Load jumper (chess piece)
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load('assets/texture/chees.png', (texture) => {
      const material = new THREE.MeshPhongMaterial({ map: texture });
      
      const objLoader = new OBJLoader();
      objLoader.load('assets/model/chees.obj', (object: THREE.Group) => {
        object.traverse((child: THREE.Object3D) => {
          if (child instanceof THREE.Mesh) {
            child.material = material;
            child.geometry.computeVertexNormals();
            child.receiveShadow = true;
            child.castShadow = true;
          }
        });
        
        object.position.set(0, 5.5, 0);
        object.scale.set(0.3, 0.3, 0.3);
        this.gameState.jumper = object;
        this.gameState.scene.add(this.gameState.jumper);
        Logger.log('Jumper loaded and added to scene');
      });
    });
  }

  private addInitialObjects(): void {
    this.generateNextObject();
  }

  private generateNextObject(): void {
    this.currScale = 0.4 + Math.random() * 0.4; // 0.4 to 0.8
    this.currObjId = Math.floor(Math.random() * this.basicObjects.length);
    this.currXORZ = Math.floor(Math.random() * 6); // 0-5
    this.currDistance = 2 + Math.random() * 6; // 2-8

    if (this.currXORZ < 5) {
      this.nextObjectPosition.x += 10 * (1 + this.currScale);
    } else {
      this.nextObjectPosition.z += 10 * (1 + this.currScale);
    }

    const basicObject = this.basicObjects[this.currObjId];
    if (basicObject) {
      const newObject = basicObject.clone();
      newObject.scale.set(this.currScale, 0.4, this.currScale);
      newObject.position.copy(this.nextObjectPosition);
      newObject.position.y = 2.0;
      newObject.castShadow = true;
      
      this.gameObjects[this.gameState.objCount] = newObject;
      this.gameState.scene.add(newObject);
      
      this.gameState.objCount++;
      this.gameState.score++;
      this.updateScore();

      // Remove old objects
      if (this.gameState.objCount > GAME_SETTINGS.MAX_VISIBLE_OBJECTS) {
        const indexToRemove = this.gameState.objCount - GAME_SETTINGS.MAX_VISIBLE_OBJECTS - 1;
        const objectToRemove = this.gameObjects[indexToRemove];
        if (objectToRemove) {
          this.gameState.scene.remove(objectToRemove);
          this.gameObjects[indexToRemove] = undefined as any;
        }
      }

      Logger.log(`Added object ${this.currObjId} at ${this.nextObjectPosition.toArray()}`);
    }
  }

  private setupEventListeners(): void {
    // Mouse/touch events
    document.addEventListener('mousedown', this.handleMouseDown.bind(this));
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    document.addEventListener('touchstart', this.handleMouseDown.bind(this));
    document.addEventListener('touchend', this.handleMouseUp.bind(this));
    
    // Restart button
    const restartButton = document.getElementById('restart-button');
    if (restartButton) {
      restartButton.addEventListener('click', this.restart.bind(this));
    }

    // Window resize
    window.addEventListener('resize', () => this.gameState.resize());
  }

  private handleMouseDown(): void {
    if (this.gameState.mouseState && !this.gameState.jumpState) {
      this.upAndDown = 1;
      this.goSpeed = 0;
      this.gameState.speedState = true;
      
      if (this.gameState.jumper) {
        this.particleSystem.addJumpParticles(this.gameState.jumper.position);
      }
    }
  }

  private handleMouseUp(): void {
    if (this.gameState.mouseState && !this.gameState.jumpState) {
      this.gameState.speedState = false;
      this.gameState.jumpState = true;
      
      if (this.gameState.jumper) {
        this.gameState.jumper.scale.y = 0.3;
        this.gameState.jumper.position.y = 5.5;
        this.particleSystem.removeJumpParticles();
      }
    }
  }

  private startGameLoop(): void {
    const clock = new THREE.Clock();
    const animate = (): void => {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
      this.update();
      this.engineEffects.update(elapsedTime);
      this.gameState.renderer.render(this.gameState.scene, this.gameState.camera);
    };
    animate();
  }

  private update(): void {
    if (this.gameState.jumpState && this.gameState.jumper) {
      this.updateJump();
    }
    
    if (this.gameState.speedState && this.gameState.jumper) {
      this.updateSpeed();
    }
    
    if (this.gameState.jumpState || this.gameState.speedState) {
      this.gameState.updateCameraPosition(this.currXORZ, this.currScale);
    }
    
    this.checkGameOver();
  }

  private updateJump(): void {
    if (!this.gameState.jumper) return;

    // Jump physics
    if (this.gameState.jumper.position.y >= 11.5) {
      this.upAndDown = 2; // Start falling
    }

    if (this.gameState.jumper.position.y <= 5.4) {
      this.upAndDown = 0; // Landed
      this.checkLanding();
    }

    // Movement
    if (this.currXORZ < 5) {
      // X-axis movement
      switch (this.upAndDown) {
        case 1: // Rising
          this.gameState.jumper.position.y += 0.2;
          this.gameState.jumper.rotation.z -= Math.PI / 30;
          this.gameState.jumper.position.x += (10 / 50) * (this.goSpeed / 30);
          this.gameState.jumper.position.z += 
            (this.nextObjectPosition.z - this.gameState.jumper.position.z) / 30;
          break;
        case 2: // Falling
          this.gameState.jumper.position.y -= 0.2;
          this.gameState.jumper.rotation.z -= Math.PI / 30;
          this.gameState.jumper.position.x += (10 / 50) * (this.goSpeed / 30);
          this.gameState.jumper.position.z += 
            (this.nextObjectPosition.z - this.gameState.jumper.position.z) / 30;
          break;
        default: // Landed
          this.gameState.jumper.position.y = 5.5;
          this.gameState.jumper.rotation.z = 0;
          this.gameState.jumper.rotation.x = 0;
      }
    } else {
      // Z-axis movement
      switch (this.upAndDown) {
        case 1: // Rising
          this.gameState.jumper.position.y += 0.2;
          this.gameState.jumper.rotation.x += Math.PI / 30;
          this.gameState.jumper.position.z += (10 / 50) * (this.goSpeed / 30);
          this.gameState.jumper.position.x += 
            (this.nextObjectPosition.x - this.gameState.jumper.position.x) / 30;
          break;
        case 2: // Falling
          this.gameState.jumper.position.y -= 0.2;
          this.gameState.jumper.rotation.x += Math.PI / 30;
          this.gameState.jumper.position.z += (10 / 50) * (this.goSpeed / 30);
          this.gameState.jumper.position.x += 
            (this.nextObjectPosition.x - this.gameState.jumper.position.x) / 30;
          break;
        default: // Landed
          this.gameState.jumper.position.y = 5.5;
          this.gameState.jumper.rotation.z = 0;
          this.gameState.jumper.rotation.x = 0;
      }
    }
  }

  private updateSpeed(): void {
    if (this.gameState.jumper) {
      this.goSpeed++;
      if (this.gameState.jumper.scale.y >= 0.1) {
        this.gameState.jumper.scale.y -= 0.003;
        this.gameState.jumper.position.y -= 0.01;
      }
    }
  }

  private checkLanding(): void {
    if (!this.gameState.jumper) return;

    const jumperPos = this.gameState.jumper.position;
    const targetPos = this.nextObjectPosition;
    const tolerance = 5 * this.currScale;

    let success = false;
    let perfect = false;

    if (this.currXORZ < 5) {
      // X-axis landing
      if (jumperPos.x > targetPos.x + tolerance) {
        this.gameState.jumpFailId = 0; // Overshot
      } else if (jumperPos.x < targetPos.x - tolerance) {
        this.gameState.jumpFailId = 1; // Undershot
      } else {
        success = true;
        perfect = Math.abs(jumperPos.x - targetPos.x) < 1;
      }
    } else {
      // Z-axis landing
      if (jumperPos.z > targetPos.z + tolerance) {
        this.gameState.jumpFailId = 2; // Overshot
      } else if (jumperPos.z < targetPos.z - tolerance) {
        this.gameState.jumpFailId = 3; // Undershot
      } else {
        success = true;
        perfect = Math.abs(jumperPos.z - targetPos.z) < 1;
      }
    }

    if (success) {
      if (perfect) {
        this.gameState.score++;
        this.particleSystem.addCenterParticles(this.gameState.jumper.position);
        Logger.log('Perfect landing! Bonus point');
      }
      
      this.gameState.score++;
      this.updateScore();
      this.generateNextObject();
      this.gameState.cameraState = true;
      this.gameState.jumpState = false;
      
      Logger.log('Landing successful');
    } else {
      this.gameState.downState = true;
      this.gameState.objCount--;
      this.gameState.score--;
    }
  }

  private checkGameOver(): void {
    if (this.gameState.downState) {
      this.showGameOver();
      this.gameState.mouseState = false;
    }
  }

  private showGameOver(): void {
    const resultElement = document.getElementById('result');
    const maskElement = document.getElementById('mask');
    const scoreElement = document.getElementById('result-score');
    
    if (resultElement) resultElement.style.display = 'block';
    if (maskElement) maskElement.style.display = 'block';
    if (scoreElement) scoreElement.textContent = this.gameState.score.toString();
  }

  private updateScore(): void {
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
      scoreElement.textContent = this.gameState.score.toString();
    }
  }

  restart(): void {
    // Reload the page for now - in a real app, you'd reset the game state
    window.location.reload();
  }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const game = new JumperGame();
  
  // Make restart globally available
  (window as any).restartGame = () => game.restart();
});

// Export for module usage
export default JumperGame;