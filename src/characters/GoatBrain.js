import { clamp, pick, rand } from '../engine/math.js';

// A "vontade própria" das cabritinhas na fazenda. Cada comportamento é um
// roteiro lido de cima para baixo; "yield" significa "espere o próximo quadro".
export class GoatBrain {
  constructor(goat, world) {
    this.goat = goat;
    this.world = world;
    this.script = this.live();
    this.spot = null;
  }

  update(dt) {
    const { value, done } = this.script.next(dt);
    if (done || value === 'fim') this.script = this.live();
    this.goat.update(dt);
  }

  // Troca o roteiro atual (carinho, chamado para brincar...).
  run(script) { this.script = script; this.script.next(0); }

  *live() {
    while (true) {
      const mood = Object.entries(this.goat.info.mood);
      let roll = Math.random() * mood.reduce((s, [, w]) => s + w, 0);
      const [name] = mood.find(([, w]) => (roll -= w) < 0) || mood[0];
      yield* this[name]();
      this.goat.lookAt = null;
      this.goat.anim = 'idle';
      yield* this.wait(rand(0.3, 1.4));
    }
  }

  // ---- Peças básicas -------------------------------------------------------

  *wait(time) { while (time > 0) time -= yield; }

  *walkTo(target, { speed = 0.95, near = 0.25, ignore = null, limit = 9 } = {}) {
    const g = this.goat;
    let dt = 0;
    while (limit > 0) {
      const to = typeof target === 'function' ? target() : target;
      const dx = to.x - g.pos.x, dz = to.z - g.pos.z, d = Math.hypot(dx, dz);
      if (d < near) { g.speed = 0; g.anim = 'idle'; return true; }
      let sx = dx / d, sz = dz / d;
      for (const o of this.world.obstacles(g)) {
        if (o === ignore) continue;
        const ox = g.pos.x - o.x, oz = g.pos.z - o.z, od = Math.hypot(ox, oz) || 0.01, gap = od - o.r;
        if (gap < 1.1) {
          const push = (1.1 - Math.max(0, gap)) * 1.3;
          // Empurra para fora e um pouco para o lado, para contornar em vez de travar.
          const side = Math.sign(ox * sz - oz * sx) || 1;
          sx += (ox / od) * push + (oz / od) * side * push * -0.7;
          sz += (oz / od) * push + (-ox / od) * side * push * -0.7;
        }
      }
      g.anim = speed > 1.6 ? 'run' : 'walk';
      g.step(sx, sz, speed, dt);
      dt = yield;
      limit -= dt;
    }
    g.speed = 0; g.anim = 'idle';
    return false;
  }

  *hops(n, height, turn = 0) {
    for (let i = 0; i < n; i++) {
      this.goat.hop(height, turn);
      this.world.onHop?.(this.goat);
      while (this.goat.jump) yield;
      yield* this.wait(0.07);
    }
  }

  // ---- Comportamentos ------------------------------------------------------

  // Vai até um enfeite, olha e dá uns pulinhos.
  *admire(d) {
    const g = this.goat, b = this.world.bounds;
    yield* this.walkTo({ x: clamp(d.x + rand(-0.5, 0.5), b.x0, b.x1), z: d.z > 0 ? b.z1 - 0.1 : b.z0 + 0.15 }, { speed: 1.3 });
    let dt = 0;
    for (let t = 0.4; t > 0; t -= dt) { g.face(d.x, d.z, dt, 10); dt = yield; }
    yield* this.wait(rand(0.8, 1.6));
    d.push = 1;
    yield* this.hops(2, 0.45);
  }

  *wander() { const all = this.world.decor?.() || []; if (all.length && Math.random() < 0.35) return yield* this.admire(pick(all)); yield* this.walkTo(this.world.freeSpot(), { speed: pick([0.85, 1, 1.9]) }); }

  *graze() {
    yield* this.walkTo(this.world.freeSpot(), {});
    this.goat.anim = 'graze';
    yield* this.wait(rand(4, 8));
  }

  *look() {
    this.goat.lookAt = this.world.camera;
    yield* this.wait(rand(1.5, 3));
  }

  *pronk() {
    const turn = pick([0, 0, Math.PI / 2, -Math.PI / 2, Math.PI]);
    yield* this.hops(Math.round(rand(2, 5)), rand(0.4, 0.8), turn);
  }

  *nap() {
    yield* this.walkTo(this.world.freeSpot(), { speed: 0.7 });
    this.goat.anim = 'sleep';
    yield* this.wait(rand(10, 18));
    this.goat.anim = 'idle';
    yield* this.wait(1);
  }

  // Sobe no feno ou no toco, comemora lá em cima e desce.
  *perch() {
    const g = this.goat, spot = this.world.takePerch(g);
    if (!spot) return yield* this.pronk();
    this.spot = spot;
    const side = Math.atan2(g.pos.x - spot.x, Math.max(0.3, g.pos.z - spot.z));
    const start = { x: spot.x + Math.sin(side) * (spot.r + 0.75), z: spot.z + Math.cos(side) * (spot.r + 0.75) };
    if (yield* this.walkTo(start, { speed: 1.8, ignore: spot, near: 0.35 })) {
      let dt = 0;
      for (let t = 0.35; t > 0; t -= dt) { g.face(spot.x, spot.z, dt, 14); dt = yield; }
      g.jumpTo(spot.x, spot.y, spot.z, 0.75, 0.6);
      this.world.onHop?.(g);
      while (g.jump) yield;
      g.lookAt = this.world.camera;
      yield* this.wait(rand(0.8, 2));
      yield* this.hops(2, 0.35, Math.PI);
      yield* this.wait(rand(1, 3));
      yield* this.climbDown();
    }
    this.leavePerch();
  }

  *climbDown() {
    const g = this.goat, s = this.spot;
    g.lookAt = null;
    const a = rand(-0.9, 0.9), d = s.r + 0.9;
    const land = this.world.clampPoint({ x: s.x + Math.sin(a) * d, z: s.z + Math.cos(a) * d });
    let dt = 0;
    for (let t = 0.3; t > 0; t -= dt) { g.face(land.x, land.z, dt, 14); dt = yield; }
    g.jumpTo(land.x, 0, land.z, 0.45, 0.5);
    while (g.jump) yield;
  }

  leavePerch() { if (this.spot) { this.spot.taken = null; this.spot = null; } }

  // Corre até uma amiga e as duas pulam juntas.
  *chase() {
    const friend = this.world.findPlaymate(this.goat);
    if (!friend) return yield* this.wander();
    const g = this.goat, f = friend.goat;
    friend.run(friend.invited(g));
    if (yield* this.walkTo(() => f.pos, { speed: 2.4, near: 1.75, ignore: f.asObstacle, limit: 6 })) {
      for (let i = 0; i < 3; i++) {
        let dt = 0;
        for (let t = 0.2; t > 0; t -= dt) { g.face(f.pos.x, f.pos.z, dt, 12); dt = yield; }
        yield* this.hops(1, 0.55);
      }
      yield* this.walkTo(this.world.freeSpot(), { speed: 2.3, limit: 4 });
    }
  }

  *invited(by) {
    const g = this.goat;
    let dt = yield;
    g.anim = 'idle'; g.lookAt = by.pos;
    for (let t = 6; t > 0 && Math.hypot(by.pos.x - g.pos.x, by.pos.z - g.pos.z) > 2; t -= dt) { g.face(by.pos.x, by.pos.z, dt); dt = yield; }
    for (let i = 0; i < 3; i++) {
      for (let t = 0.32; t > 0; t -= dt) { g.face(by.pos.x, by.pos.z, dt, 12); dt = yield; }
      yield* this.hops(1, 0.5);
    }
    yield* this.walkTo(this.world.freeSpot(), { speed: 2.3, limit: 4 });
    yield 'fim';
  }

  // Ganhou carinho: pula de alegria e espera a Lorena chegar perto.
  *greeted(lorena, onPetted) {
    const g = this.goat;
    let dt = yield;
    while (g.jump) dt = yield;
    g.anim = 'idle'; g.lookAt = this.world.camera;
    const cam = this.world.camera;
    for (let t = 0.25; t > 0; t -= dt) { g.face(cam.x, cam.z, dt, 12); dt = yield; }
    yield* this.hops(2, 0.4);
    g.lookAt = lorena.pos;
    for (let t = 7; t > 0 && !lorena.isPetting(g); t -= dt) { g.face(cam.x, cam.z, dt, 3); dt = yield; }
    if (lorena.isPetting(g)) {
      g.anim = 'cheer';
      onPetted?.();
      yield* this.wait(2.2);
    }
    g.lookAt = null; g.anim = 'idle';
    if (this.spot) { yield* this.climbDown(); this.leavePerch(); }
    yield 'fim';
  }

  // Garante que ninguém saia do pasto nem atravesse o feno.
  contain() {
    const g = this.goat;
    if (g.jump || this.spot) return;
    for (const o of this.world.obstacles(g)) {
      const dx = g.pos.x - o.x, dz = g.pos.z - o.z, d = Math.hypot(dx, dz) || 0.01, min = o.r + 0.3;
      if (d < min) { g.pos.x += (dx / d) * (min - d) * 0.25; g.pos.z += (dz / d) * (min - d) * 0.25; }
    }
    const b = this.world.bounds;
    g.pos.x = clamp(g.pos.x, b.x0, b.x1);
    g.pos.z = clamp(g.pos.z, b.z0, b.z1);
  }
}
