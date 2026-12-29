export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Aproximação suave, igual em qualquer velocidade de tela.
export const damp = (from, to, k, dt) => from + (to - from) * (1 - Math.exp(-k * dt));
export const angleTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
// Sorteio repetível, para o cenário nascer sempre igual.
export function seeded(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}
