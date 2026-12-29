import * as THREE from 'three';
import { angleTo, clamp, rand } from '../engine/math.js';

// Para onde a Lorena vai e o que ela faz. O desenho fica em PuppetLorena.js.
export class LorenaBase {
  constructor(world) {
    this.world = world;
    this.root = new THREE.Group();
    this.heading = 0;
    this.t = 0; this.phase = 0; this.speed = 0;
    this.anim = 'idle';
    this.target = null; this.goat = null;
    this.waveTime = 0; this.petTime = 0; this.rest = rand(5, 8);
    this.blink = 2;
    this.asObstacle = { x: 0, z: 0, r: 0.75 };
    this.buildModel();
  }

  get pos() { return this.root.position; }

  // ---- Ordens --------------------------------------------------------------

  walkTo(point) { this.goat = null; this.petTime = 0; this.waveTime = 0; this.target = this.world.clampPoint(point); this.limit = 12; }
  visit(goat) { this.target = null; this.petTime = 0; this.waveTime = 0; this.goat = goat; this.limit = 9; }
  // Acena ou faz joinha, como na arte.
  wave(time = 2, thumbsUp = false) { if (!this.goat) { this.waveTime = time; this.target = null; this.thumbsUp = thumbsUp; } }
  isPetting(goat) { return this.goat === goat && this.petTime > 0; }

  // ---- Quadro a quadro -----------------------------------------------------

  update(dt) {
    this.t += dt;
    this.think(dt);
    this.animate(dt);
    this.asObstacle.x = this.pos.x; this.asObstacle.z = this.pos.z;
  }

  think(dt) {
    this.anim = 'idle'; this.speed = 0;
    if (this.waveTime > 0) { this.waveTime -= dt; this.anim = this.thumbsUp ? 'joinha' : 'wave'; this.face(this.world.camera, dt); return; }

    if (this.goat) {
      const g = this.goat, d = Math.hypot(g.pos.x - this.pos.x, g.pos.z - this.pos.z);
      if (this.petTime > 0) {
        this.petTime -= dt; this.anim = 'pet'; this.face(g.pos, dt);
        if (this.petTime <= 0) { this.goat = null; this.rest = rand(5, 9); }
        return;
      }
      this.limit -= dt;
      if (this.limit < 0) { this.goat = null; return; }
      const reach = g.pos.y > 0.3 ? 1.75 : 1.5;
      if (d < reach) { if (!g.jump) this.petTime = 2.3; this.face(g.pos, dt); return; }
      this.go(g.pos, 2.3, dt, g);
      return;
    }

    if (this.target) {
      this.limit -= dt;
      if (this.limit < 0 || Math.hypot(this.target.x - this.pos.x, this.target.z - this.pos.z) < 0.2) { this.target = null; this.rest = rand(6, 11); return; }
      this.go(this.target, 1.7, dt);
      return;
    }

    // Sem ordens, ela passeia de vez em quando e acena.
    this.face(this.world.camera, dt, 2);
    if (this.onDuty) return;
    this.rest -= dt;
    if (this.rest < 0) {
      if (Math.random() < 0.35) this.wave(2, Math.random() < 0.5); else this.walkTo(this.world.freeSpot());
      this.rest = rand(6, 11);
    }
  }

  go(to, speed, dt, except) {
    const dx = to.x - this.pos.x, dz = to.z - this.pos.z, d = Math.hypot(dx, dz) || 1;
    let sx = dx / d, sz = dz / d;
    for (const o of this.world.obstacles(this)) {
      if (o === except?.asObstacle || (except && o.taken === except)) continue;
      const ox = this.pos.x - o.x, oz = this.pos.z - o.z, od = Math.hypot(ox, oz) || 0.01, gap = od - o.r - 0.1;
      if (gap < 0.8) {
        const push = (0.8 - Math.max(0, gap)) * 1.5, side = Math.sign(ox * sz - oz * sx) || 1;
        sx += (ox / od) * push - (oz / od) * side * push * 0.8;
        sz += (oz / od) * push + (ox / od) * side * push * 0.8;
      }
    }
    const turn = angleTo(this.heading, Math.atan2(sx, sz));
    this.heading += clamp(turn, -7 * dt, 7 * dt);
    const v = speed * clamp(1.2 - Math.abs(turn) / 1.6, 0.15, 1);
    this.pos.x += Math.sin(this.heading) * v * dt;
    this.pos.z += Math.cos(this.heading) * v * dt;
    this.speed = v; this.anim = 'walk';
  }

  face(p, dt, k = 7) { this.heading += angleTo(this.heading, Math.atan2(p.x - this.pos.x, p.z - this.pos.z)) * (1 - Math.exp(-k * dt)); }
}
