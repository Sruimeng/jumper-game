import * as THREE from 'three';
import { Group, Sprite, SpriteMaterial } from 'three';
import { Logger } from '@/utils/logger';

export class ParticleSystem {
  private sprites: Group;
  private centerSprites: Group;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.sprites = new Group();
    this.centerSprites = new Group();
    this.createSprites();
  }

  private createSprites(): void {
    // Create jump particles
    for (let i = 0; i < 200; i++) {
      const material = new SpriteMaterial({ color: 0xff0000 * Math.random() });
      const sprite = new Sprite(material);
      sprite.scale.set(0.1, 0.1, 0.1);
      this.sprites.add(sprite);
    }

    // Create center particles
    for (let i = 0; i < 200; i++) {
      const material = new SpriteMaterial({ color: 0xffffff });
      const sprite = new Sprite(material);
      sprite.scale.set(0.1, 0.1, 0.1);
      this.centerSprites.add(sprite);
    }
  }

  addJumpParticles(position: THREE.Vector3): void {
    this.sprites.position.copy(position);
    this.scene.add(this.sprites);
    this.animateJumpParticles();
    Logger.log('Added jump particles at', position);
  }

  addCenterParticles(position: THREE.Vector3): void {
    this.centerSprites.position.set(position.x, 2.5, position.z);
    this.scene.add(this.centerSprites);
    this.animateCenterParticles();
    Logger.log('Added center particles at', position);
  }

  private animateJumpParticles(): void {
    for (let i = 0; i < this.sprites.children.length; i++) {
      const particle = this.sprites.children[i] as Sprite;
      this.animateParticle(particle, new THREE.Vector3(0, 0, 0));
    }
  }

  private animateCenterParticles(): void {
    for (let i = 0; i < this.centerSprites.children.length; i++) {
      const particle = this.centerSprites.children[i] as Sprite;
      particle.scale.set(0.2, 0.2, 0.2);
      this.animateCenterParticle(particle);
    }
  }

  private animateParticle(particle: Sprite, target: THREE.Vector3): void {
    const angle = Math.random() * Math.PI * 2;
    const elevation = Math.random() * Math.PI * 2;
    
    particle.position.set(
      5 * Math.cos(angle) * Math.cos(elevation),
      5 * Math.cos(angle) * Math.sin(elevation),
      5 * Math.sin(angle)
    );

    // Note: In a real implementation, you would use TWEEN.js or a custom animation system
    // For now, this is a placeholder for the animation logic
  }

  private animateCenterParticle(particle: Sprite): void {
    const angle = Math.random() * Math.PI * 2;
    const distance = 5 + Math.random() * 1.5;
    
    particle.position.set(
      distance * Math.cos(angle),
      2.5,
      distance * Math.sin(angle)
    );

    // Note: Animation implementation would go here
  }

  removeJumpParticles(): void {
    this.scene.remove(this.sprites);
    Logger.log('Removed jump particles');
  }

  removeCenterParticles(): void {
    this.scene.remove(this.centerSprites);
    Logger.log('Removed center particles');
  }
}