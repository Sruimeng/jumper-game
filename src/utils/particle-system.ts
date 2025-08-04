import * as THREE from 'three';
import { Group, Sprite, SpriteMaterial } from 'three';
import { Logger } from '@/utils/logger';

export class ParticleSystem {
  private sprites: Group;
  private centerSprites: Group;
  private scene: THREE.Scene;
  private particles: Array<{
    sprite: Sprite;
    velocity: THREE.Vector3;
    life: number;
    maxLife: number;
    initialScale: number;
  }> = [];
  private centerParticles: Array<{
    sprite: Sprite;
    angle: number;
    radius: number;
    speed: number;
    life: number;
    maxLife: number;
  }> = [];
  private clock = new THREE.Clock();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.sprites = new Group();
    this.centerSprites = new Group();
    this.createSprites();
    this.startAnimationLoop();
  }

  private createSprites(): void {
    // Create jump particles with better colors
    for (let i = 0; i < 100; i++) {
      const hue = Math.random() * 0.1 + 0.05; // Red to orange range
      const color = new THREE.Color().setHSL(hue, 1, 0.5 + Math.random() * 0.3);
      const material = new SpriteMaterial({ 
        color,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
      const sprite = new Sprite(material);
      sprite.scale.set(0.1, 0.1, 0.1);
      sprite.visible = false;
      this.sprites.add(sprite);
    }

    // Create center particles with cool colors
    for (let i = 0; i < 150; i++) {
      const hue = Math.random() * 0.2 + 0.5; // Blue to cyan range
      const color = new THREE.Color().setHSL(hue, 0.8, 0.6 + Math.random() * 0.2);
      const material = new SpriteMaterial({ 
        color,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });
      const sprite = new Sprite(material);
      sprite.scale.set(0.05, 0.05, 0.05);
      sprite.visible = false;
      this.centerSprites.add(sprite);
    }
  }

  addJumpParticles(position: THREE.Vector3): void {
    this.sprites.position.copy(position);
    this.scene.add(this.sprites);
    this.resetJumpParticles();
    Logger.log('Added jump particles at', position);
  }

  addCenterParticles(position: THREE.Vector3): void {
    this.centerSprites.position.set(position.x, 2.5, position.z);
    this.scene.add(this.centerSprites);
    this.resetCenterParticles();
    Logger.log('Added center particles at', position);
  }

  private resetJumpParticles(): void {
    this.particles = [];
    
    for (let i = 0; i < this.sprites.children.length; i++) {
      const sprite = this.sprites.children[i] as Sprite;
      const angle = Math.random() * Math.PI * 2;
      const elevation = Math.random() * Math.PI * 0.5; // Upward direction
      const speed = 2 + Math.random() * 3;
      
      sprite.position.set(
        (Math.random() - 0.5) * 0.5,
        0,
        (Math.random() - 0.5) * 0.5
      );
      
      sprite.visible = true;
      sprite.material.opacity = 0.8;
      
      this.particles.push({
        sprite,
        velocity: new THREE.Vector3(
          Math.cos(angle) * Math.cos(elevation) * speed,
          Math.sin(elevation) * speed + 1,
          Math.sin(angle) * Math.cos(elevation) * speed
        ),
        life: 0,
        maxLife: 1 + Math.random() * 0.5,
        initialScale: 0.1 + Math.random() * 0.1
      });
    }
  }

  private resetCenterParticles(): void {
    this.centerParticles = [];
    
    for (let i = 0; i < this.centerSprites.children.length; i++) {
      const sprite = this.centerSprites.children[i] as Sprite;
      const angle = (i / this.centerSprites.children.length) * Math.PI * 2;
      const radius = 0.5 + Math.random() * 2;
      const speed = 0.5 + Math.random() * 1.5;
      
      sprite.position.set(
        radius * Math.cos(angle),
        (Math.random() - 0.5) * 0.5,
        radius * Math.sin(angle)
      );
      
      sprite.visible = true;
      sprite.material.opacity = 0.6;
      
      this.centerParticles.push({
        sprite,
        angle,
        radius,
        speed,
        life: 0,
        maxLife: 2 + Math.random() * 1
      });
    }
  }

  private startAnimationLoop(): void {
    const animate = () => {
      requestAnimationFrame(animate);
      this.updateParticles();
    };
    animate();
  }

  private updateParticles(): void {
    const deltaTime = this.clock.getDelta();
    
    // Update jump particles
    this.particles.forEach(particle => {
      particle.life += deltaTime;
      
      if (particle.life >= particle.maxLife) {
        particle.sprite.visible = false;
        return;
      }
      
      // Apply gravity and velocity
      particle.velocity.y -= 9.8 * deltaTime;
      particle.sprite.position.add(particle.velocity.clone().multiplyScalar(deltaTime));
      
      // Fade out
      const lifeRatio = particle.life / particle.maxLife;
      particle.sprite.material.opacity = 0.8 * (1 - lifeRatio);
      
      // Scale down
      const scale = particle.initialScale * (1 - lifeRatio * 0.8);
      particle.sprite.scale.set(scale, scale, scale);
    });
    
    // Update center particles
    this.centerParticles.forEach(particle => {
      particle.life += deltaTime;
      
      if (particle.life >= particle.maxLife) {
        particle.sprite.visible = false;
        return;
      }
      
      // Rotate around center
      particle.angle += particle.speed * deltaTime;
      const radius = particle.radius * (1 + particle.life * 0.5);
      
      particle.sprite.position.set(
        radius * Math.cos(particle.angle),
        particle.sprite.position.y + Math.sin(particle.life * 5) * 0.1,
        radius * Math.sin(particle.angle)
      );
      
      // Fade out
      const lifeRatio = particle.life / particle.maxLife;
      particle.sprite.material.opacity = 0.6 * (1 - lifeRatio);
      
      // Scale up then down
      const scaleProgress = lifeRatio * 2;
      const scale = 0.05 * Math.min(scaleProgress, 2 - scaleProgress);
      particle.sprite.scale.set(scale, scale, scale);
    });
  }

  removeJumpParticles(): void {
    this.particles.forEach(particle => {
      particle.sprite.visible = false;
    });
    this.scene.remove(this.sprites);
    Logger.log('Removed jump particles');
  }

  removeCenterParticles(): void {
    this.centerParticles.forEach(particle => {
      particle.sprite.visible = false;
    });
    this.scene.remove(this.centerSprites);
    Logger.log('Removed center particles');
  }
}