import * as THREE from 'three';
import { sizeOf, texture } from '../../engine/art.js';
import { shadow } from '../../engine/Puppet.js';
import { clamp, seeded } from '../../engine/math.js';

// Fazenda em 2.5D: ilustrações recortadas, em pé, espalhadas num chão com profundidade.

export const PERCHES = [{ x: -2.75, z: -1.5, r: 0.95, y: 0.86, kind: 'feno' }, { x: 2.9, z: -1.3, r: 0.95, y: 0.86, kind: 'feno' }];
export const SOLIDS = [];
// Cercado da Captura: porteira no meio da frente.
export const PEN = { x0: -3.5, x1: 3.5, z0: -6.5, z1: -3.7, gate: 0.8 };

let withPen = false;
function pathAmount(x, z) {
  const line = (ax, az, bx, bz) => { const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); return Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)); };
  const d = withPen ? Math.min(line(0, -4.6, 0.3, -2), line(0.3, -2, 0.8, 1.6), line(0.8, 1.6, -0.4, 5.5), line(-0.4, 5.5, -1, 14)) : Math.min(line(-4.4, -7.4, -2.6, -4.4), line(-2.6, -4.4, 0.5, -2.6), line(0.5, -2.6, 0.9, 1.5), line(0.9, 1.5, -0.6, 5.5), line(-0.6, 5.5, -1.2, 14));
  return clamp((0.95 + (Math.sin(x * 2.3 + z) + Math.sin(z * 3.1 - x)) * 0.09 - d) / 0.35, 0, 1);
}

function ground() {
  const g = new THREE.PlaneGeometry(64, 34, 256, 136).rotateX(-Math.PI / 2).translate(0, 0, 3);
  const pos = g.attributes.position, mix = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) mix[i] = pathAmount(pos.getX(i), pos.getZ(i));
  g.setAttribute('aMix', new THREE.BufferAttribute(mix, 1));
  for (const n of ['grama', 'terra']) texture(n).wrapS = texture(n).wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { a: { value: texture('grama') }, b: { value: texture('terra') } },
    vertexShader: 'attribute float aMix; varying float m; varying vec2 w; void main(){ m=aMix; w=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D a,b; varying float m; varying vec2 w; void main(){
      vec3 g=texture2D(a,w*vec2(.21,-.33)).rgb*.72+texture2D(a,w*vec2(.071,-.11)+.3).rgb*.34; vec3 d=texture2D(b,w*vec2(.3,-.3)).rgb;
      float n=texture2D(a,w*vec2(.5,-.4)).g; float k=smoothstep(.35,.65,m+(n-.4)*.7*step(.02,m)*step(m,.98));
      vec3 c=mix(g*(1.-.28*smoothstep(0.,.5,m)*(1.-k)),d,k); float far=smoothstep(-4.,-13.5,w.y); c=mix(c,vec3(.47,.66,.2),far*.75); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = -10;
  return m;
}

// Várias cópias da mesma ilustração numa malha só. items: [x, z, altura, y?, espelhada?]
function stand(name, items, { sway = 0, time } = {}) {
  const [w, h] = sizeOf(name), pos = [], uv = [], idx = [], bend = [];
  items.sort((a, b) => a[1] - b[1]).forEach(([x, z, H, y = 0, mirror = false], i) => {
    const W = (H * w) / h, [l, r] = mirror ? [1, 0] : [0, 1];
    pos.push(x - W / 2, y - 0.05, z, x + W / 2, y - 0.05, z, x + W / 2, y + H, z, x - W / 2, y + H, z);
    uv.push(l, 0, r, 0, r, 1, l, 1); bend.push(0, 0, sway * H, sway * H);
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 1));
  g.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ map: texture(name), alphaTest: 0.4, alphaToCoverage: true, toneMapped: false, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = time || { value: 0 };
    s.vertexShader = `attribute float aBend; uniform float uTime;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uTime*1.4 + position.x*.8 + position.z)*aBend;');
  };
  return new THREE.Mesh(g, mat);
}

function sky() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512);
  l.addColorStop(0, '#2f9bea'); l.addColorStop(0.3, '#86cbf5'); l.addColorStop(0.5, '#d9f0f6'); l.addColorStop(1, '#d9f0f6');
  g.fillStyle = l; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const flat = (name, H, opts = {}) => {
  const [w, h] = sizeOf(name);
  return new THREE.Mesh(new THREE.PlaneGeometry((H * w) / h, H), new THREE.MeshBasicMaterial({ map: texture(name), transparent: true, depthWrite: false, toneMapped: false, ...opts }));
};

export function buildFarm(scene, { pen = false, festive = false } = {}) {
  withPen = pen;
  const rnd = seeded(31), time = { value: 0 };
  scene.background = sky();
  scene.add(ground());

  const back = flat('fundo', 13);
  back.position.set(0, 3.0, -14); back.renderOrder = -9;
  const sun = flat('sol', 2.3);
  sun.position.set(7.6, 7.9, -20); sun.renderOrder = -12;
  const clouds = [['nuvem2', -7, 7.6, 1.5], ['nuvem1', 2.2, 8.2, 1.15], ['nuvem2', 11.5, 7.2, 1.35], ['nuvem1', -15, 8, 1.4]].map(([n, x, y, h]) => { const m = flat(n, h); m.position.set(x, y, -18); m.renderOrder = -11; scene.add(m); return m; });
  scene.add(back, sun);

  const place = (name, items, o) => scene.add(stand(name, items, { time, ...o }));
  place('celeiro', [[pen ? -5.4 : -4.5, pen ? -9.6 : -8, 4.5]]);
  const mill = flat('catavento', 4.3);
  mill.position.set(pen ? 2.6 : 1.35, 2.1, -9.6); mill.renderOrder = -8; scene.add(mill);
  place('arvore', [[-9.4, -8.4, 4.6], [5.9, -8.6, 4.4], [9.9, -6.4, 5, 0, true], [-12.6, -5, 5, 0, true]], { sway: 0.008 });
  place('feno', PERCHES.map((p, i) => [p.x, p.z - 0.05, 1.12, 0, i === 1]));
  place('cerca', pen ? [[-8.8, -5.6, 1.35], [8.8, -5.6, 1.35]] : [[4.1, -5.4, 1.35], [6.9, -5.4, 1.35], [9.7, -5.4, 1.35], [-8.8, -5.6, 1.35], [-11.6, -5.6, 1.35]]);
  place('moita', [[-7.2, -6.7, 1.2], [pen ? 5.2 : 2.9, -6.2, 0.95], [7.9, -4.2, 1.2], [-6.1, -2.6, 1], [6.6, -0.6, 1.1], [-7.6, 1.4, 1.2]], { sway: 0.01 });
  const kinds = { flores: [], flores_b: [], flores_r: [] }, tufts = [];
  for (const [x, z] of [[-3.3, 3.9], [3.3, 3.8], [-4.9, 0.6], [4.9, 1.4], ...(pen ? [] : [[-1.9, -5.4], [2.2, -4.6], [-0.9, -7.6]]), [-5.8, 3.4], [5.9, 3.5], [1.9, 5.6], [-2.6, 5.9], [7.7, 1.9]]) { const k = Object.keys(kinds)[Math.floor(rnd() * 3)]; kinds[k].push([x, z, 0.62 + rnd() * 0.22, 0, rnd() > 0.5]); }
  while (tufts.length < 64) { const x = (rnd() - 0.5) * 22, z = 7.4 - rnd() * 15; if (pathAmount(x, z) < 0.05 && !(pen && x > PEN.x0 - 0.3 && x < PEN.x1 + 0.3 && z > PEN.z0 - 0.3 && z < PEN.z1 + 0.5) && !PERCHES.some((p) => Math.hypot(p.x - x, p.z - z) < 1)) tufts.push([x, z, 0.24 + rnd() * 0.2, 0, rnd() > 0.5]); }
  for (const k in kinds) if (kinds[k].length) place(k, kinds[k], { sway: 0.03 });
  place('capim', tufts, { sway: 0.09 });
  place('pedras', [[-4.4, 2.5, 0.4], [4.2, -3.2, 0.45], [5.2, 4.7, 0.42]]);
  for (const [x, z, w] of [[pen ? -5.4 : -4.5, pen ? -9.4 : -7.8, 7], [pen ? 2.6 : 1.35, -9.5, 2], [5.9, -8.5, 4.2], [-9.4, -8.3, 4.2], [9.9, -6.3, 4.4], ...PERCHES.map((p) => [p.x, p.z, 2.8])]) { const s = shadow(w); s.position.set(x, 0.015, z); scene.add(s); }

  const flags = festive ? bunting(scene) : null;
  const gate = pen ? buildPen(scene, place) : null;

  let t = 0;
  const animate = (dt) => {
    t += dt; time.value = t;
    clouds.forEach((c, i) => { c.position.x += dt * (0.13 + i * 0.03); if (c.position.x > 19) c.position.x = -19; });
    sun.rotation.z = Math.sin(t * 0.3) * 0.15;
    if (flags) flags.forEach((f, i) => { f.rotation.x = Math.sin(t * 1.8 + i * 0.7) * 0.22; });
    gate?.update(dt);
  };
  return { animate, gate, time };
}

// Bandeirinhas entre o celeiro e o cata-vento, prêmio da fase 3.
function bunting(scene) {
  const colors = ['#e0218f', '#ffc531', '#2f8fd8', '#ffffff', '#e5383b', '#4fae3f'], flags = [];
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.46, 0], 3));
  const pts = [];
  for (let i = 0; i <= 26; i++) {
    const k = i / 26, u = (k * 2) % 1, x = -4.6 + k * 11, y = 4.15 - Math.sin(u * Math.PI) * 0.75;
    pts.push(new THREE.Vector3(x, y, -7.6));
    const f = new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: colors[i % 6], side: THREE.DoubleSide, toneMapped: false }));
    f.position.set(x, y, -7.59); scene.add(f); flags.push(f);
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#7a4a24' })));
  return flags;
}

function gateTexture() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 230;
  const g = c.getContext('2d');
  const plank = (x, y, w, h, a = 0) => {
    g.save(); g.translate(x, y); g.rotate(a);
    const l = g.createLinearGradient(0, -h / 2, 0, h / 2);
    l.addColorStop(0, '#f0b56c'); l.addColorStop(0.25, '#dd9549'); l.addColorStop(0.8, '#b86c2c'); l.addColorStop(1, '#8a4a1c');
    g.fillStyle = l; g.strokeStyle = '#6e3a16'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(110,58,22,.35)'; g.lineWidth = 2;
    for (const k of [-0.2, 0.16]) { g.beginPath(); g.moveTo(-w / 2 + 14, h * k); g.lineTo(w / 2 - 18, h * k + 2); g.stroke(); }
    g.restore();
  };
  plank(160, 118, 330, 26, -0.52); plank(160, 45, 304, 32); plank(160, 118, 304, 30); plank(160, 190, 304, 32);
  plank(22, 115, 214, 34, Math.PI / 2); plank(298, 115, 214, 34, Math.PI / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function buildPen(scene, place) {
  const { x0, x1, z0, z1, gate } = PEN, H = 1.3, [w, h] = sizeOf('cerca');
  const wide = (H * w) / h, half = (gate + x1) / 2;
  place('cerca', [[-half, z1, H], [half, z1, H], [-wide * 0.93, z0, H], [0, z0, H], [wide * 0.93, z0, H]]);
  // Laterais, em perspectiva.
  for (const x of [x0, x1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, H), new THREE.MeshBasicMaterial({ map: texture('cerca'), alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(x, H / 2 - 0.05, (z0 + z1) / 2); m.rotation.y = Math.PI / 2; scene.add(m);
  }
  const hinge = new THREE.Group(), leaf = new THREE.Mesh(new THREE.PlaneGeometry(gate * 2, 1.12), new THREE.MeshBasicMaterial({ map: gateTexture(), alphaTest: 0.4, alphaToCoverage: true, side: THREE.DoubleSide, toneMapped: false }));
  leaf.position.set(gate, 0.6, 0); hinge.add(leaf); hinge.position.set(-gate, 0, z1 + 0.02); scene.add(hinge);
  let want = 1, now = 1;
  return {
    set(open) { want = open ? 1 : 0; },
    get closed() { return now < 0.03; },
    update(dt) { now += Math.sign(want - now) * Math.min(Math.abs(want - now), dt * 2.4); hinge.rotation.y = now * now * (3 - 2 * now) * 1.75; },
  };
}
