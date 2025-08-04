import * as THREE from 'three';

export class EngineEffects {
  private scene: THREE.Scene;
  private engineParticles: THREE.Points[] = [];
  private glowSprites: THREE.Sprite[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.createEngineEffects();
  }

  private createEngineEffects(): void {
    // Engine glow effects
    this.createEngineGlow(-20, 5, -20, 0x00ffff);
    this.createEngineGlow(20, 8, 20, 0xff00ff);
    
    // Particle systems for engine exhaust
    this.createEngineParticles(-20, 3, -20, 0x00ffff);
    this.createEngineParticles(20, 6, 20, 0xff00ff);
  }

  private createEngineGlow(x: number, y: number, z: number, color: number): void {
    const spriteMaterial = new THREE.SpriteMaterial({
      map: this.createGlowTexture(),
      color: color,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.8
    });

    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.position.set(x, y, z);
    sprite.scale.set(10, 10, 1);
    this.scene.add(sprite);
    this.glowSprites.push(sprite);
  }

  private createEngineParticles(x: number, y: number, z: number, color: number): void {
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = x + (Math.random() - 0.5) * 5;
      positions[i * 3 + 1] = y + Math.random() * 2;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 5;

      colors[i * 3] = (color >> 16) & 255 / 255;
      colors[i * 3 + 1] = (color >> 8) & 255 / 255;
      colors[i * 3 + 2] = color & 255 / 255;

      sizes[i] = Math.random() * 3 + 1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 2,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.6,
      depthWrite: false
    });

    const particles = new THREE.Points(geometry, material);
    this.scene.add(particles);
    this.engineParticles.push(particles);
  }

  private createGlowTexture(): THREE.Texture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext('2d')!;

    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.3)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  update(time: number): void {
    // Animate engine glows
    this.glowSprites.forEach((sprite, index) => {
      const scale = 8 + Math.sin(time * 2 + index) * 2;
      sprite.scale.set(scale, scale, 1);
      sprite.material.opacity = 0.6 + Math.sin(time * 3 + index) * 0.2;
    });

    // Animate engine particles
    this.engineParticles.forEach((particles) => {
      const positions = particles.geometry.attributes.position!.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1]! -= 0.1; // Move particles down
        if (positions[i + 1]! < 0) {
          positions[i + 1] = 5 + Math.random() * 2; // Reset to top
        }
      }
      particles.geometry.attributes.position!.needsUpdate = true;
    });
  }
}