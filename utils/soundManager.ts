import * as THREE from 'three';

class SoundController {
  private listener: THREE.AudioListener | null = null;
  private jumpSound: THREE.Audio | null = null;
  private coinSound: THREE.Audio | null = null;
  private gameOverSound: THREE.Audio | null = null;
  
  private jumpBuffer: AudioBuffer | null = null;
  private coinBuffer: AudioBuffer | null = null;
  private gameOverBuffer: AudioBuffer | null = null;

  init(listener: THREE.AudioListener) {
    this.listener = listener;
    const ctx = listener.context;
    
    try {
      // Create buffers
      this.jumpBuffer = this.createJumpBuffer(ctx);
      this.coinBuffer = this.createCoinBuffer(ctx);
      this.gameOverBuffer = this.createGameOverBuffer(ctx);
      
      // Create Three.js Audio objects
      this.jumpSound = new THREE.Audio(listener);
      this.jumpSound.setBuffer(this.jumpBuffer);
      this.coinSound = new THREE.Audio(listener);
      this.coinSound.setBuffer(this.coinBuffer);
      this.gameOverSound = new THREE.Audio(listener);
      this.gameOverSound.setBuffer(this.gameOverBuffer);
    } catch (error) {
      console.warn('Failed to initialize Web Audio buffers:', error);
    }
  }

  playJump() {
    this.playSound(this.jumpSound, 0.2);
  }

  playCoin() {
    this.playSound(this.coinSound, 0.15);
  }

  playGameOver() {
    this.playSound(this.gameOverSound, 0.3);
  }

  private playSound(audio: THREE.Audio | null, volume: number) {
    if (!audio) return;
    
    const ctx = this.listener?.context;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch((err) => console.warn('Could not resume AudioContext:', err));
    }
    
    try {
      if (audio.isPlaying) {
        audio.stop();
      }
      audio.setVolume(volume);
      audio.play();
    } catch (err) {
      console.warn('Playback error:', err);
    }
  }

  private createJumpBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.22; // 220ms
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      
      // Up-sweeping sound
      const f0 = 140;
      const f1 = 650;
      const a = (f1 - f0) / duration;
      const phase = 2 * Math.PI * (f0 * t + 0.5 * a * t * t);
      
      // Anti-pop envelope
      const envelope = t < 0.02 
        ? (t / 0.02) 
        : Math.max(0, 1 - (t - 0.02) / (duration - 0.02));
      
      data[i] = Math.sin(phase) * envelope;
    }
    return buffer;
  }

  private createCoinBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 0.35; // 350ms
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      
      // Two sequential high-pitched notes to simulate coin pickup (B5 then E6)
      let freq = 987.77;
      let localT = t;
      let localDur = 0.11;
      
      if (t > 0.11) {
        freq = 1318.51;
        localT = t - 0.11;
        localDur = 0.24;
      }
      
      const envelope = Math.max(0, 1 - (localT / localDur));
      const sine = Math.sin(2 * Math.PI * freq * t);
      const square = Math.sign(Math.sin(2 * Math.PI * freq * t)) * 0.15;
      
      data[i] = (sine * 0.85 + square) * envelope;
    }
    return buffer;
  }

  private createGameOverBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const duration = 1.2; // 1.2 seconds descending
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      
      // Down-sweeping frequency for dramatic loss
      const f0 = 260;
      const f1 = 55;
      const a = (f1 - f0) / duration;
      const phase = 2 * Math.PI * (f0 * t + 0.5 * a * t * t);
      
      const sine = Math.sin(phase);
      const triangle = Math.abs((phase % (2 * Math.PI)) / Math.PI - 1) * 2 - 1;
      const noise = (Math.random() - 0.5) * 0.04;
      
      const envelope = Math.max(0, 1 - t / duration);
      data[i] = (sine * 0.6 + triangle * 0.3 + noise) * envelope;
    }
    return buffer;
  }
}

export const soundManager = new SoundController();
