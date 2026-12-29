import { el } from './dom.js';

const COLORS = ['#e0218f', '#ffc531', '#2f8fd8', '#ffffff', '#e5383b', '#4fae3f'];

export function confetti(parent) {
  parent.append(el('div.confete', { ariaHidden: 'true' }, ...Array.from({ length: 46 }, (_, i) => {
    const n = el('i');
    n.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % 6]};animation-delay:${Math.random() * 1.3}s;animation-duration:${2.4 + Math.random() * 1.6}s;--giro:${Math.random() * 900 - 450}deg;--lado:${Math.random() * 90 - 45}px`;
    return n;
  })));
}
