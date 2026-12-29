import * as THREE from 'three';
import { el } from './dom.js';

// Balões de fala, corações e "zzz" que acompanham os personagens.
export class Bubbles {
  constructor() {
    this.layer = el('div.baloes', { ariaLive: 'polite' });
    document.getElementById('ui').prepend(this.layer);
    this.items = new Set();
    this.v = new THREE.Vector3();
    this.top = 0; // altura coberta pelos botões de cima
  }

  attach(node, target, height, time) {
    const item = { node, target, height, until: performance.now() + time };
    this.layer.append(node);
    this.items.add(item);
    return item;
  }

  say(target, height, text, name, below = false) {
    // Um balão por vez, para a tela nunca encher de texto.
    for (const i of this.items) if (i.speech) this.remove(i);
    const node = el(`div.balao${below ? '.abaixo' : ''}`, {}, name ? el('strong', {}, name) : null, el('span', {}, text));
    Object.assign(this.attach(node, target, height, 3400), { speech: true, below });
  }

  float(target, height, text, kind) {
    const node = el('div.solto', {}, el(`i.${kind}`, {}, text));
    node.firstChild.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 70)}px`);
    this.attach(node, target, height, 1900);
  }

  hearts(target, height) {
    for (let i = 0; i < 6; i++) setTimeout(() => this.float(target, height, '♥', 'coracao'), i * 230);
  }

  // Setinha que mostra onde tocar. Só existe uma.
  point(target, height) {
    if (this.arrow?.target === target) return;
    if (this.arrow) this.remove(this.arrow);
    this.arrow = target ? this.attach(el('div.solto', {}, el('i.seta', { ariaHidden: 'true' })), target, height, 1e9) : null;
  }

  destroy() { this.clear(); this.layer.remove(); }

  remove(item) { item.node.remove(); this.items.delete(item); }
  clear() { [...this.items].forEach((i) => this.remove(i)); }

  update(camera) {
    const now = performance.now();
    for (const i of this.items) {
      if (now > i.until) { this.remove(i); continue; }
      this.v.copy(i.target.position); this.v.y += i.height;
      this.v.project(camera);
      let x = (this.v.x * 0.5 + 0.5) * innerWidth;
      let y = (0.5 - this.v.y * 0.5) * innerHeight;
      if (i.speech) {
        i.width ??= i.node.offsetWidth / 2 + 10;
        const safe = Math.min(innerWidth - i.width, Math.max(i.width, x));
        i.node.style.setProperty('--ponta', `${x - safe}px`);
        x = safe;
        i.tall ??= i.node.offsetHeight + 16;
        if (this.top && !i.below) y = Math.max(y, this.top + i.tall);
      }
      i.node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
  }
}
