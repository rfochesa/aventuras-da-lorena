import * as THREE from 'three';
import { Goat } from '../characters/PuppetGoat.js';
import { Lorena } from '../characters/PuppetLorena.js';
import { clamp, pick, rand } from '../engine/math.js';
import { buildFarm, PERCHES, SOLIDS } from './farm/scenery.js';
import { Bubbles } from '../ui/Bubbles.js';

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

// O que todo cenário de pasto tem: câmera, espaço, cabritinhas, Lorena e balões.
// A fazenda e a Captura partem daqui.
export class FieldScene {
  constructor(game, farm) {
    this.game = game;
    this.brains = [];
    this.view = { y: 5.6, fov: 27, tallFov: 2.5, lookY: 1.35, lookZ: -0.6, z1: 3.6 };
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 120);
    const { animate, gate, time } = buildFarm(this.scene, farm);
    this.animateFarm = animate;
    this.gate = gate; this.time = time;
    this.decor = [];
    this.bounds = { x0: -4.5, x1: 4.5, z0: -2.7, z1: 3.6 };
    this.perches = PERCHES.map((p) => ({ ...p, taken: null }));
    this.bubbles = new Bubbles();

    this.world = {
      game,
      bounds: this.bounds,
      camera: this.camera.position,
      obstacles: (me) => this.obstacles(me),
      decor: () => this.decor,
      freeSpot: () => this.freeSpot(),
      clampPoint: (p) => this.clampPoint(p),
      takePerch: (goat) => {
        const free = this.perches.filter((p) => !p.taken);
        if (!free.length) return null;
        const spot = pick(free);
        spot.taken = goat;
        return spot;
      },
      findPlaymate: (goat) => pick(this.brains.filter((b) => b.goat !== goat && !b.spot && !b.goat.jump && ['idle', 'graze'].includes(b.goat.anim) && this.lorena.goat !== b.goat)),
      onHop: () => {},
    };

    this.lorena = new Lorena(this.world);
    this.lorena.pos.set(0, 0, 1.9);
    this.scene.add(this.lorena.root);

    this.marker = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.34, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    this.marker.position.y = 0.05;
    this.scene.add(this.marker);
  }

  addGoat(info, [x, z], Brain) {
    const goat = new Goat(info);
    goat.pos.set(x, 0, z);
    goat.heading = rand(-0.8, 0.8);
    goat.asObstacle = { x, z, r: 0.62, owner: goat };
    this.scene.add(goat.root);
    const brain = new Brain(goat, this.world);
    this.brains.push(brain);
    return brain;
  }

  // Solta a memória de vídeo; as ilustrações ficam, porque servem a todas as telas.
  exit() {
    this.bubbles.destroy();
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  }

  // ---- Espaço --------------------------------------------------------------

  obstacles(me) {
    const list = [...this.perches, ...SOLIDS];
    for (const { goat, spot } of this.brains) if (goat !== me && !spot) list.push(goat.asObstacle);
    if (me !== this.lorena) list.push(this.lorena.asObstacle);
    return list;
  }

  clampPoint({ x, z }) {
    const b = this.bounds, p = { x: clamp(x, b.x0, b.x1), z: clamp(z, b.z0, b.z1) };
    for (const o of this.perches) {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 0.01, min = o.r + 0.5;
      if (d < min) { p.x = o.x + (dx / d) * min; p.z = o.z + (Math.abs(dz) / d) * min; }
    }
    return p;
  }

  freeSpot() {
    const b = this.bounds;
    for (let i = 0; i < 12; i++) {
      const p = { x: rand(b.x0, b.x1), z: rand(b.z0, b.z1) };
      if (this.obstacles(null).every((o) => Math.hypot(o.x - p.x, o.z - p.z) > o.r + 0.8)) return p;
    }
    return { x: 0, z: 1.5 };
  }

  target(ray) {
    const hits = ray.intersectObjects([...this.brains.map((b) => b.goat.hit), this.lorena.hit]);
    return hits[0]?.object;
  }

  hover(ray) { return !!this.target(ray); }

  groundPoint(ray) { return ray.ray.intersectPlane(GROUND, new THREE.Vector3()); }

  markGround(to) {
    this.marker.position.set(to.x, 0.05, to.z);
    this.marker.material.opacity = 0.9;
  }

  // ---- Quadro a quadro -----------------------------------------------------

  update(dt) {
    this.animateFarm(dt);
    for (const d of this.decor) d.update(dt);
    for (const b of this.brains) {
      b.update(dt);
      b.contain();
      b.goat.asObstacle.x = b.goat.pos.x; b.goat.asObstacle.z = b.goat.pos.z;
      if (b.goat.anim === 'sleep') {
        b.zzz = (b.zzz ?? 0.6) - dt;
        if (b.zzz < 0) { this.bubbles.float(b.goat.root, 1.0, 'z', 'zzz'); b.zzz = 1.3; }
      }
    }
    this.lorena.update(dt);
    if (this.marker.material.opacity > 0) {
      this.marker.material.opacity -= dt * 1.1;
      this.marker.scale.setScalar(1.7 - this.marker.material.opacity * 0.7);
    }
    this.bubbles.update(this.camera);
  }

  // A câmera é fixa. Só se ajusta ao formato da tela, para as cabritinhas
  // ficarem sempre no espaço livre entre o título e os botões.
  resize(w, h, { top, bottom }) {
    const free = Math.max(160, h - top - bottom), aspect = w / free, cam = this.camera;
    const tall = clamp((1.5 - aspect) / 0.8, 0, 1);
    const v = this.view;
    cam.position.set(0, v.y + tall * 1.4, 16.4);
    cam.fov = v.fov + tall * v.tallFov;
    cam.lookAt(0, v.lookY - tall * 0.1, v.lookZ);
    cam.aspect = aspect;
    cam.setViewOffset(w, free, 0, -top, w, h);
    cam.updateMatrixWorld();
    // Largura do pasto que cabe na tela na altura em que as cabritinhas andam.
    const half = Math.tan((cam.fov * Math.PI) / 360) * aspect * 13.4;
    const x = clamp(half - 0.75, 2.2, 5.6);
    Object.assign(this.bounds, { x0: -x, x1: x, z1: v.z1 });
    // Em telas estreitas, o feno e o toco que ficariam cortados não são usados.
    this.perches.forEach((p) => { if (Math.abs(p.x) > x + 0.5 && !p.taken) p.taken = 'fora'; else if (p.taken === 'fora' && Math.abs(p.x) <= x + 0.5) p.taken = null; });
  }
}
