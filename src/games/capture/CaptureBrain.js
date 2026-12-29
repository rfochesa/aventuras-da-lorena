import { GoatBrain } from '../../characters/GoatBrain.js';
import { clamp, rand } from '../../engine/math.js';

// Cabritinha na Captura. Estados: solta -> segue -> entrando -> presa
export class CaptureBrain extends GoatBrain {
  setup(quirk, hiding) {
    this.quirk = quirk;
    this.hiding = hiding;
    this.state = 'solta';
    this.script = this.loose();
  }

  update(dt) {
    const { done } = this.script.next(dt);
    if (done) this.script = this.state === 'presa' ? this.penned() : this.state === 'segue' ? this.follow() : this.loose();
    this.goat.update(dt);
  }

  // ---- Solta no pasto ------------------------------------------------------

  *loose() {
    const g = this.goat;
    if (this.quirk === 'dorme') { g.anim = 'sleep'; while (true) yield; }
    if (this.quirk === 'esconde') {
      // Atrás do feno, espiando de vez em quando.
      while (true) {
        g.anim = 'idle';
        yield* this.wait(rand(1.6, 3.2));
        yield* this.hops(1, 0.45);
      }
    }
    while (true) {
      if (this.quirk === 'pula') yield* this.hops(3, 0.6);
      else if (Math.random() < 0.5) { g.anim = 'graze'; yield* this.wait(rand(2, 4)); g.anim = 'idle'; } else yield* this.walkTo(this.world.freeSpot(), { limit: 5 });
      yield* this.wait(rand(0.5, 1.5));
    }
  }

  // Responde ao chamado. Devolve o que dizer, e se ela já vem.
  called(byWhistle) {
    const g = this.goat, quirk = this.quirk;
    if (quirk === 'dorme' && !this.stirred) {
      if (byWhistle) return null;
      this.stirred = true;
      this.run(this.yawn());
      return { text: 'Méé... só mais um minutinho.', comes: false };
    }
    if (quirk === 'foge' && !byWhistle) {
      this.quirk = null;
      this.run(this.runAway());
      return { text: 'MÉÉÉ! Você não me pega!', comes: false };
    }
    if (quirk === 'esconde' || quirk === 'dorme') this.quirk = null;
    this.state = 'segue';
    g.lookAt = null;
    this.run(this.join());
    return { text: quirk === 'esconde' ? 'MÉÉÉ! Você me achou!' : quirk === 'dorme' ? 'Tá bom, já acordei!' : null, comes: true };
  }

  *yawn() {
    const g = this.goat;
    yield;
    for (let i = 0; i < 2; i++) { g.pose.squash = 0.12; yield* this.wait(0.35); }
    yield* this.wait(0.8);
  }

  *runAway() {
    const g = this.goat, l = this.world.lorena(), b = this.world.bounds;
    yield;
    yield* this.hops(1, 0.5);
    // Foge para o canto mais longe da Lorena, mas sempre à vista.
    const spots = [[b.x0, b.z0 + 0.6], [b.x1, b.z0 + 0.6], [b.x0, b.z1 - 0.3], [b.x1, b.z1 - 0.3]].map(([x, z]) => this.world.clampPoint({ x, z }));
    spots.sort((p, q) => Math.hypot(q.x - l.x, q.z - l.z) - Math.hypot(p.x - l.x, p.z - l.z));
    yield* this.walkTo(spots[0], { speed: 2.9, limit: 4 });
    g.lookAt = this.world.camera;
    g.anim = 'look';
    yield* this.wait(2.5);
    g.lookAt = null;
  }

  // ---- Seguindo a Lorena ---------------------------------------------------

  *join() {
    yield;
    while (this.goat.jump) yield;
    this.goat.anim = 'idle';
    yield* this.hops(2, 0.4);
    yield* this.follow();
  }

  *follow() {
    const g = this.goat;
    let dt = 0;
    while (this.state === 'segue') {
      const to = this.world.trail(this), dx = to.x - g.pos.x, dz = to.z - g.pos.z, d = Math.hypot(dx, dz);
      if (g.jump) { dt = yield; continue; }
      if (d > (this.moving ? 0.22 : 0.6)) {
        this.moving = true;
        const speed = clamp(d * 2, 1.1, 3.6);
        g.anim = speed > 1.9 ? 'run' : 'walk';
        g.step(dx / d, dz / d, speed, dt);
        // A que pula vai saltitando, mas não perde o caminho.
        if (this.quirk === 'pula' && d > 0.9) { g.jumpTo(g.pos.x + (dx / d) * 0.75, 0, g.pos.z + (dz / d) * 0.75, 0.5, 0.42); this.world.onHop(g); }
      } else { this.moving = false; g.speed = 0; g.anim = 'idle'; }
      dt = yield;
    }
  }

  // ---- Entrando no cercado -------------------------------------------------

  *straight(x, z, speed = 2.3, limit = 5) {
    const g = this.goat;
    let dt = 0;
    while (limit > 0) {
      const dx = x - g.pos.x, dz = z - g.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.16) break;
      g.anim = speed > 1.9 ? 'run' : 'walk';
      if (d < 0.7) { g.pos.x += (dx / d) * Math.min(d, speed * dt); g.pos.z += (dz / d) * Math.min(d, speed * dt); g.speed = speed; g.heading = Math.atan2(dx, dz); } else g.step(dx / d, dz / d, speed, dt);
      dt = yield; limit -= dt;
    }
    g.speed = 0; g.anim = 'idle';
  }

  *enter(delay, door, slot) {
    const g = this.goat;
    yield;
    while (g.jump) yield;
    yield* this.wait(delay);
    yield* this.straight(door.x, door.z + 1.05);
    if (this.quirk === 'pula') { yield* this.hops(2, 0.6); this.quirk = null; }
    yield* this.straight(door.x, door.z - 0.7);
    yield* this.straight(slot.x, slot.z);
    if (this.quirk === 'escapa') {
      // Entra, pensa melhor e sai. Só faz isso uma vez.
      this.quirk = null;
      yield* this.wait(0.7);
      this.world.onEscape(this);
      yield* this.hops(1, 0.5);
      yield* this.straight(door.x, door.z - 0.7, 2.9);
      yield* this.straight(door.x, door.z + 1.2, 2.9);
      this.state = 'solta';
      this.world.onOut(this);
      yield* this.runAway();
      return;
    }
    this.state = 'presa';
    this.world.onIn(this);
    yield* this.hops(1, 0.4);
  }

  // Dentro do cercado, feliz da vida.
  *penned() {
    const g = this.goat;
    while (this.state === 'presa') {
      g.lookAt = this.world.camera;
      const r = Math.random();
      if (r < 0.3) yield* this.hops(2, 0.4); else { g.anim = r < 0.55 ? 'look' : r < 0.8 ? 'idle' : 'cheer'; yield* this.wait(rand(1.5, 3)); }
      g.anim = 'idle';
      yield* this.wait(rand(0.5, 2));
    }
  }

  *party() {
    yield;
    while (true) { this.goat.anim = 'cheer'; yield* this.hops(2, 0.6); yield* this.wait(rand(0.2, 0.9)); }
  }

  contain() {
    if (this.state === 'solta') { if (this.quirk !== 'esconde') super.contain(); return; }
    if (this.state !== 'segue' || this.goat.jump) return;
    // Na fila, só desvia do feno e das amigas.
    const g = this.goat;
    for (const o of this.world.obstacles(g)) {
      const dx = g.pos.x - o.x, dz = g.pos.z - o.z, d = Math.hypot(dx, dz) || 0.01, min = o.owner ? 0.75 : o.r + 0.2;
      if (d < min) { g.pos.x += (dx / d) * (min - d) * 0.3; g.pos.z += (dz / d) * (min - d) * 0.3; }
    }
  }
}
