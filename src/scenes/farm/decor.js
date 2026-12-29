import * as THREE from 'three';
import { sizeOf, texture } from '../../engine/art.js';
import { shadow } from '../../engine/Puppet.js';

// Quanto cada ponto do desenho balança com o vento (u da esquerda para a direita, v de baixo para cima).
const BEND = {
  nada: () => 0,
  topo: (u, v) => Math.max(0, v - 0.35) * 0.05,
  roupas: (u, v) => (u > 0.12 && u < 0.88 && v > 0.27 && v < 0.78 ? (0.78 - v) * 0.22 : 0),
};
// Partes soltas: posição do apoio na prancha, em fração do desenho principal.
const PARTS = {
  balanco: [{ art: 'e_balanco_assento', box: [254 - 14, 372 - 298, 164, 212], full: [480, 354], pivot: 40, swing: 0.1 }],
  lago: [[262, 744, 152, 152], [420, 806, 86, 80], [510, 826, 94, 88]].map(([x, y, w, h], i) => ({ art: `e_pato${i}`, box: [x - 48, y - 640, w, h], full: [780, 376], pivot: h, float: i + 1 })),
};

function board(art, W, H, bend, water, time) {
  const g = new THREE.PlaneGeometry(W, H, 28, 14).translate(0, H / 2, 0), uv = g.attributes.uv, a = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++) a[i] = BEND[bend](uv.getX(i), uv.getY(i)) * H;
  g.setAttribute('aBend', new THREE.BufferAttribute(a, 1));
  const m = new THREE.MeshBasicMaterial({ map: texture(art), alphaTest: 0.4, alphaToCoverage: true, toneMapped: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = time;
    s.vertexShader = `attribute float aBend; uniform float uTime;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uTime*1.7 + position.x*2.4)*aBend;');
    // Água: só os pontos azuis cintilam, escorrendo para baixo.
    if (water) s.fragmentShader = `uniform float uTime;\n${s.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n float agua = smoothstep(.12,.35,diffuseColor.b-diffuseColor.r); diffuseColor.rgb += agua*.13*sin(vMapUv.y*70.+uTime*5.+sin(vMapUv.x*46.)*1.6);');
  };
  m.customProgramCacheKey = () => (water ? 'agua' : 'vento');
  return new THREE.Mesh(g, m);
}

export function buildDecor(d, time) {
  const root = new THREE.Group(), [w, h] = sizeOf(`e_${d.id}`), H = (d.wide * h) / w, k = (p) => d.wide / p.full[0];
  const main = board(`e_${d.id}`, d.wide, H, d.bend, d.water, time);
  root.add(main);
  const parts = (PARTS[d.id] || []).map((p) => {
    const s = k(p), [x, y, pw, ph] = p.box, m = board(p.art, pw * s, ph * s, 'nada', false, time), hold = new THREE.Group();
    // O grupo gira no ponto de apoio; o desenho fica pendurado (ou em pé) nele.
    hold.position.set((x + pw / 2) * s - d.wide / 2, H - (y + p.pivot) * s, 0.02 + (p.float || 0) * 0.01);
    m.position.y = -(ph - p.pivot) * s; hold.add(m); root.add(hold);
    return { ...p, hold, x0: hold.position.x, y0: hold.position.y };
  });
  const shade = shadow(d.wide * 1.05, d.wide * 0.3); root.add(shade);
  root.position.set(d.x, -0.04, d.z);
  const o = { info: d, root, hit: main, x: d.x, z: d.z, born: 1, push: 0, update };
  main.userData.decor = o;
  function update(dt) {
    const t = time.value;
    // Aparece crescendo, com um pulinho.
    if (o.born < 1) { o.born = Math.min(1, o.born + dt * 1.3); const b = o.born; root.scale.setScalar(Math.max(0.01, 1 + Math.pow(b - 1, 3) * 2.7 + Math.pow(b - 1, 2) * 1.7)); }
    o.push = Math.max(0, o.push - dt * 0.35);
    for (const p of parts) {
      if (p.swing) p.hold.rotation.z = Math.sin(t * 1.9) * (p.swing + o.push * 0.12);
      if (p.float) { p.hold.position.set(p.x0 + Math.sin(t * 0.5 + p.float * 1.7) * 0.05, p.y0 + Math.sin(t * 1.8 + p.float) * 0.012 + Math.abs(Math.sin(t * 7)) * o.push * 0.05, p.hold.position.z); p.hold.rotation.z = Math.sin(t * 1.5 + p.float * 2) * 0.035; }
    }
  }
  return o;
}
