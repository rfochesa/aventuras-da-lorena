import * as THREE from 'three';
import { LorenaBase } from './Lorena.js';
import { Puppet, shadow } from '../engine/Puppet.js';
import { sizeOf } from '../engine/art.js';
import { LORENA } from '../data/puppets.js';
import { outfitById, outfitViews } from '../data/outfits.js';
import { damp, pick, rand } from '../engine/math.js';

export class Lorena extends LorenaBase {
  // Troca de roupa sem recomeçar a cena.
  dress(id) {
    for (const p of new Set([...Object.values(this.views), ...Object.values(this.heads)])) { this.root.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); }
    this.drawViews(id); this.view = 'frente';
  }

  drawViews(id) {
    const { heads, neck, ear, px } = LORENA, outfit = outfitById(id), own = outfit.price !== 0, views = own ? outfitViews(outfit, sizeOf) : LORENA.views;
    this.views = {}; this.own = own;
    for (const [name, v] of Object.entries(views)) {
      if (own && name === 'joia') { this.views.joia = this.views.frente; continue; }
      const p = new Puppet(v.art, v.bones, v.px || px);
      p.side = v.side || 0; p.mesh.visible = false;
      this.root.add(p.mesh);
      this.views[name] = p;
    }
    // Cabeças com expressões, encaixadas no pescoço da vista de frente.
    this.heads = {};
    if (own) return;
    const zoom = 0.97, foot = views.frente.bones.foot;
    for (const [name, [art, ex, ey]] of Object.entries(heads)) {
      // O pescoço e o pé, no sistema de medidas da própria cabeça.
      const at = (x, y) => [ex + (x - ear[0]) / zoom, ey + (y - ear[1]) / zoom];
      const [w, h] = sizeOf(art);
      const p = new Puppet(art, { foot: at(...foot), neck: at(...neck), head: { below: h + 40 }, dome: [w * 0.55, h * 0.58, w * 0.5] }, px / zoom);
      p.mesh.visible = false; p.mesh.position.z = 0.012;
      this.root.add(p.mesh);
      this.heads[name] = p;
    }
  }

  buildModel() {
    this.drawViews(this.world.game.state.data.outfit);
    this.view = 'frente'; this.face_ = 'sorri'; this.faceTime = 3;
    this.flip = 1; this.dir = 1; this.swap = 0; this.q = { squash: 0, roll: 0, head: 0, y: 0, lean: 0 };
    this.shade = shadow(1.75);
    this.root.add(this.shade);
    this.hit = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.2, 3, 8), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.position.y = 1.2;
    this.root.add(this.hit);
  }

  express(name, time = 2) { this.face_ = name; this.faceTime = time; }

  animate(dt) {
    const t = this.t, sx = Math.sin(this.heading), cz = Math.cos(this.heading);
    let view = 'frente';
    if (this.anim === 'walk') view = Math.abs(sx) > 0.5 ? 'lado' : cz < 0 ? 'costas' : 'frente';
    if (this.anim === 'joinha') view = 'joia';
    if (this.anim === 'pet') view = 'joia';
    this.hold = (this.hold ?? 0) - dt;
    if (view !== this.view && this.hold < 0) { this.view = view; this.swap = 1; this.hold = 0.28; }
    if (['lado', 'joia'].includes(view) && this.anim !== 'joinha' && Math.abs(sx) > 0.2) this.dir = Math.sign(sx);
    if (this.anim === 'joinha') this.dir = 1;
    this.swap = Math.max(0, this.swap - dt * 4);
    this.flip = damp(this.flip, this.views[this.view].side ? this.dir : 1, 15, dt);

    // Expressões: conversa rindo, faz carinho sorrindo, pisca de vez em quando.
    this.faceTime -= dt;
    if (this.faceTime < 0) {
      if (this.face_ === 'sorri') this.express(pick(['pisca', 'uau', 'ri', 'pisca']), rand(1.1, 1.9)); else this.express('sorri', rand(2.5, 5));
    }
    if (this.anim === 'wave' && this.waveTime > 0.3) { this.face_ = 'ri'; this.faceTime = 0.8; }

    let squash = Math.sin(t * 2.1) * 0.006, roll = 0, head = Math.sin(t * 0.95) * 0.03, y = 0;
    const legs = [0, 0, 0, 0], lift = [0, 0, 0, 0];
    if (this.anim === 'walk') {
      this.phase += dt * this.speed * 3.7;
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      roll = s * 0.035; y = Math.abs(s) * 0.05; head = -s * 0.03;
      lift[0] = Math.max(0, c) * 11; lift[1] = Math.max(0, -c) * 11;
      // Nas roupas novas o balanço do corpo faz o passo; a perna só acompanha.
      if (this.own) { roll = s * 0.05; lift[0] *= 0.9; lift[1] *= 0.9; }
      if (this.view === 'lado') { const k = this.own ? 7 : 15; legs[0] = s * k; legs[1] = -s * k; }
    } else if (this.anim === 'wave') {
      squash += Math.sin(t * 9) * 0.018; roll = Math.sin(t * 4.5) * 0.03; head = Math.sin(t * 4.5) * 0.06;
    } else if (this.anim === 'joinha') {
      squash += Math.max(0, Math.sin(t * 6)) * 0.025; head = Math.sin(t * 3) * 0.04;
    } else if (this.anim === 'pet') {
      roll = this.dir * (0.05 + Math.sin(t * 7) * 0.035); head = Math.sin(t * 3.5) * 0.05;
    }
    const q = this.q;
    q.squash = damp(q.squash, squash, 14, dt); q.roll = damp(q.roll, roll, 12, dt); q.head = damp(q.head, head, 9, dt); q.y = damp(q.y, y, 18, dt);
    const pop = this.swap ? -Math.sin(this.swap * Math.PI) * 0.05 : 0, turn = 1 - Math.sin(this.swap * Math.PI) * 0.35;
    const yaw = Math.sin(t * 0.55) * 0.35, common = { uSquash: q.squash + pop, uRoll: q.roll, uHead: q.head, uYaw: yaw, uNod: Math.sin(t * 0.8) * 0.15, uFlip: this.flip * turn };
    for (const p of Object.values(this.views)) {
      p.mesh.visible = p === this.views[this.view];
      if (!p.mesh.visible) continue;
      p.set(common); p.u.uLegX.value.set(...legs); p.u.uLegY.value.set(...lift);
      p.mesh.position.y = q.y; p.mesh.renderOrder = 100 + this.pos.z * 10;
    }
    for (const [name, p] of Object.entries(this.heads)) {
      p.mesh.visible = this.view === 'frente' && name === this.face_;
      if (p.mesh.visible) { p.set({ ...common, uYaw: 0, uNod: 0 }); p.mesh.position.y = q.y; p.mesh.renderOrder = 100.01 + this.pos.z * 10; }
    }
    this.root.rotation.y = 0;
  }
}
