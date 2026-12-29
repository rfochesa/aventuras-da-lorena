import * as THREE from 'three';
import { SaveManager } from './SaveManager.js';
import { GameState } from './GameState.js';
import { AudioManager } from './AudioManager.js';
import { SceneManager } from './SceneManager.js';
import { SAVE_KEY } from '../data/config.js';

// O motor: desenha, conta o tempo, recebe cliques e guarda os gerenciadores.
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.mobile = matchMedia('(pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.maxRatio = this.mobile ? 1.75 : 2;

    this.state = new GameState(new SaveManager(SAVE_KEY));
    this.audio = new AudioManager(this.state);
    this.scenes = new SceneManager(this);
    this.insets = { top: 0, bottom: 0 };
    this.ray = new THREE.Raycaster();
    this.last = 0;
    this.slow = 0;

    addEventListener('resize', () => this.resize());
    this.bindPointer();
  }

  bindPointer() {
    const aim = (e) => {
      const { scene, camera } = this.scenes.current;
      const p = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      scene.updateMatrixWorld();
      this.ray.setFromCamera(p, camera);
      return this.ray;
    };
    this.canvas.addEventListener('click', (e) => this.scenes.current?.tap?.(aim(e)));
    if (!this.mobile) {
      this.canvas.addEventListener('pointermove', (e) => {
        if (this.scenes.current) this.canvas.style.cursor = this.scenes.current.hover?.(aim(e)) ? 'pointer' : 'default';
      });
    }
  }

  // As telas avisam quanto do topo e do rodapé está coberto por botões,
  // e a câmera centraliza o cenário no espaço livre.
  setInsets(insets) { this.insets = insets; this.resize(); }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.maxRatio));
    this.renderer.setSize(w, h, false);
    this.scenes.current?.resize?.(w, h, this.insets);
  }

  start() {
    this.renderer.setAnimationLoop((now) => {
      const real = (now - this.last) / 1000;
      this.last = now;
      const dt = Math.min(real, 0.05);
      const cur = this.scenes.current;
      if (!cur) return;
      cur.update(dt);
      this.adapt(real); // antes de desenhar: mudar o tamanho apaga a tela
      this.renderer.render(cur.scene, cur.camera);
    });
  }

  // Aparelho lento: reduz a resolução aos poucos para o movimento continuar suave.
  adapt(real) {
    if (real > 0.5) return;
    this.slow = this.slow * 0.97 + (real > 0.03 ? 0.03 : 0);
    if (this.slow > 0.7 && this.maxRatio > 1) {
      this.maxRatio = Math.max(1, this.maxRatio - 0.35);
      this.slow = 0;
      this.resize();
    }
  }
}
