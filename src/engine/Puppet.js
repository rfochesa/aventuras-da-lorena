import * as THREE from 'three';
import { clamp } from './math.js';
import { sizeOf, texture } from './art.js';

// Marionete 2.5D: uma ilustração sobre uma malha fina, dobrada por "ossos".
// Todas as medidas de "bones" são em pixels da ilustração (x para a direita, y para baixo).
//   foot [x, y] ponto de apoio      legs [[x, raio], ...] com hip/ankle em y
//   neck [x, y] pescoço             head { below, x0, x1, not } região da cabeça
//   ears/tail/paw { from, to, r }   dome [x, y, raio] volume do rosto (dá o giro em profundidade)
const VERT = `
attribute vec4 aLeg; attribute vec4 aPart; attribute vec2 aEar; attribute float aDome;
uniform vec2 uFoot, uNeck, uTailAt, uPawAt; uniform vec4 uLegX, uLegY;
uniform float uHead, uYaw, uNod, uEar, uTail, uPaw, uSquash, uRoll, uFlip, uPx, uLean;
varying vec2 vUv; varying float vShade;
vec2 turn(vec2 p, vec2 c, float a){ float s=sin(a), k=cos(a); p-=c; return c+vec2(p.x*k-p.y*s, p.x*s+p.y*k); }
void main(){
  vUv = uv; vec2 p = position.xy;
  p = turn(p, aEar, uEar*aPart.y);
  p = turn(p, uTailAt, uTail*aPart.z);
  p = turn(p, uPawAt, uPaw*aPart.w);
  p.x += uYaw*aDome*11.; p.y += uNod*aDome*8.;
  p = turn(p, uNeck, uHead*aPart.x);
  p.x += dot(aLeg, uLegX); p.y -= dot(aLeg, uLegY);
  float h = uFoot.y-p.y;
  p = vec2(uFoot.x+(p.x-uFoot.x)*(1.-uSquash*.6)+uLean*h, uFoot.y-h*(1.+uSquash));
  p = turn(p, uFoot-vec2(0.,55.), uRoll);
  vec3 q = vec3((p.x-uFoot.x)*uFlip, uFoot.y-p.y, 0.)/uPx;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(q,1.);
}`;
const FRAG = `
uniform sampler2D map; uniform float uAlpha; varying vec2 vUv;
void main(){ vec4 c = texture2D(map, vUv); c.a *= uAlpha; if(c.a<.01) discard; gl_FragColor = c; 
#include <colorspace_fragment>
}`;

const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const along = (part, x, y) => {
  if (!part) return 0;
  const [ax, ay] = part.from, dx = part.to[0] - ax, dy = part.to[1] - ay, len = Math.hypot(dx, dy);
  const t = ((x - ax) * dx + (y - ay) * dy) / len, side = Math.abs((x - ax) * dy - (y - ay) * dx) / len;
  return t < 0 || side > (part.r ?? 30) ? 0 : smooth(0, len * 0.8, t) * (1 - smooth(part.r * 0.75, part.r, side));
};

export class Puppet {
  constructor(name, bones, pxPerUnit, blinkName) {
    const [w, h] = sizeOf(name), nx = Math.ceil(w / 5), ny = Math.ceil(h / 5);
    const g = new THREE.PlaneGeometry(1, 1, nx, ny), n = g.attributes.position.count, uv = g.attributes.uv;
    const pos = new Float32Array(n * 3), leg = new Float32Array(n * 4), part = new Float32Array(n * 4), ear = new Float32Array(n * 2), dome = new Float32Array(n);
    const b = { legs: [], ears: [], ...bones };
    for (let i = 0; i < n; i++) {
      const x = uv.getX(i) * w, y = (1 - uv.getY(i)) * h;
      pos.set([x, y, 0], i * 3);
      if (b.hip) {
        const down = smooth(b.hip, b.ankle, y);
        const raw = b.legs.map(([lx, r]) => Math.exp(-(((x - lx) / r) ** 2) * 1.6)), sum = raw.reduce((s, v) => s + v, 0) || 1;
        raw.forEach((v, k) => { leg[i * 4 + k] = (v / sum) * down; });
      }
      let head = 0;
      if (b.head) {
        const { below, x0 = -1, x1 = 1e4, not } = b.head;
        const neck = x > x0 && x < x1;
        head = neck ? 1 - smooth(below - 16, below + 12, y) : y < below + 2 ? 1 : 0;
        if (not && x > not[0] && x < not[2] && y > not[1] && y < not[3]) head = 0;
        if (b.dome) { const [cx, cy, r] = b.dome; dome[i] = head * Math.sqrt(Math.max(0, 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r))); }
      }
      part[i * 4] = head;
      b.ears.forEach((e) => { const v = along(e, x, y); if (v) { part[i * 4 + 1] = v * Math.sign(e.to[0] - e.from[0]); ear.set(e.from, i * 2); } });
      part[i * 4 + 2] = along(b.tail, x, y);
      part[i * 4 + 3] = b.paw && x < b.paw.x1 && y > b.paw.y0 && y < b.paw.y1 ? 1 - smooth(b.paw.x1 - 26, b.paw.x1, x) : 0;
    }
    const set = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s));
    set('position', pos, 3); set('aLeg', leg, 4); set('aPart', part, 4); set('aEar', ear, 2); set('aDome', dome, 1);
    const V = (a = [0, 0]) => ({ value: new THREE.Vector2(...a) }), F = (v = 0) => ({ value: v });
    this.u = {
      map: { value: texture(name) }, uAlpha: F(1), uFoot: V(b.foot), uNeck: V(b.neck), uTailAt: V(b.tail?.from), uPawAt: V(b.paw?.at),
      uLegX: { value: new THREE.Vector4() }, uLegY: { value: new THREE.Vector4() },
      uHead: F(), uYaw: F(), uNod: F(), uEar: F(), uTail: F(), uPaw: F(), uSquash: F(), uRoll: F(), uLean: F(), uFlip: F(1), uPx: F(pxPerUnit),
    };
    this.open = texture(name); this.closed = blinkName ? texture(blinkName) : this.open;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
  }

  set(values) { for (const k in values) this.u[k].value = values[k]; }
  blink(shut) { this.u.map.value = shut ? this.closed : this.open; }
}

let blob;
export function shadow(w, d = w * 0.38) {
  if (!blob) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(38,60,14,.62)'); r.addColorStop(0.55, 'rgba(38,60,14,.36)'); r.addColorStop(1, 'rgba(38,60,14,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    blob = new THREE.CanvasTexture(c); blob.colorSpace = THREE.SRGBColorSpace;
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  m.position.y = 0.02; m.renderOrder = -5;
  return m;
}
