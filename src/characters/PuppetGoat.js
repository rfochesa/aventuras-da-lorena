import * as THREE from 'three';
import { GoatBase } from './Goat.js';
import { Puppet, shadow } from '../engine/Puppet.js';
import { PUPPETS } from '../data/puppets.js';
import { clamp, damp } from '../engine/math.js';

const PX = 134; // pixels da ilustração por unidade de cenário

export class Goat extends GoatBase {
  buildModel() {
    const { id, size } = this.info, def = PUPPETS[id];
    const make = (d) => { const p = new Puppet(d.art, d.bones, PX / size, d.blink); p.side = d.side; this.root.add(p.mesh); return p; };
    this.stand = make(def);
    this.resting = def.rest ? make(PUPPETS[def.rest]) : null;
    if (this.resting) this.resting.mesh.visible = false;
    this.facing = def.side; this.flip = def.side;
    this.swap = 0;
    this.shade = shadow(1.55 * size);
    this.root.add(this.shade);
    // Área de toque maior que o desenho: ninguém precisa ter mira.
    this.hit = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.position.y = 0.85; this.hit.userData.goat = this;
    this.root.add(this.hit);
  }

  showBlink(shut) { this.stand.blink(shut); this.resting?.blink(shut); }

  applyPose(p, t) {
    const dt = 1 / 60, walking = (this.anim === 'walk' || this.anim === 'run') && !this.jump;
    // O papel vira de lado conforme a direção, com uma folga para não ficar trocando à toa.
    const sx = Math.sin(this.heading);
    if (Math.abs(sx) > 0.25) this.facing = Math.sign(sx);
    this.flip = damp(this.flip, this.facing, 13, dt);

    const wantRest = this.anim === 'sleep' && !!this.resting;
    if (this.resting && wantRest !== this.resting.mesh.visible) { this.resting.mesh.visible = wantRest; this.stand.mesh.visible = !wantRest; this.swap = 1; }
    this.swap = Math.max(0, this.swap - dt * 3.2);
    const pop = this.swap ? -Math.sin(this.swap * Math.PI) * 0.16 : 0;

    const graze = this.anim === 'graze' ? 1 : 0, cheer = this.anim === 'cheer' ? 1 : 0;
    this.bend = damp(this.bend ?? 0, graze, 5, dt);
    for (const d of [this.stand, this.resting]) {
      if (!d?.mesh.visible) continue;
      const s = d.side, legs = [p.a, p.b, p.c, p.d], u = d.u;
      // Passo: cada pé avança e levanta na sua vez.
      const ph = this.phase, up = walking ? [Math.cos(ph), -Math.cos(ph), -Math.cos(ph), Math.cos(ph)] : [0, 0, 0, 0];
      u.uLegX.value.set(...legs.map((a) => -a * 23 * s));
      u.uLegY.value.set(...up.map((v, i) => Math.max(0, v) * 9 + Math.abs(this.jump ? legs[i] : 0) * 13));
      const yaw = clamp(p.yaw, -0.9, 0.9) * 0.55 + Math.sin(t * 0.8) * 0.25;
      d.set({
        uFlip: this.flip * s,
        uHead: s * (p.head * 0.55 + clamp(p.neck, 0, 0.5) * 0.18 + this.bend * (0.34 + Math.sin(t * 7) * 0.07)) + p.tilt * 0.55 + Math.sin(t * 1.3) * 0.025,
        uYaw: yaw, uNod: clamp(p.head * 1.6 + this.bend, -1, 1) + (this.talk > 0 ? Math.sin(t * 30) * 0.3 : 0),
        uEar: -p.ear * 0.55 + Math.sin(t * 2.1) * 0.05 + (walking ? Math.sin(this.phase * 2) * 0.12 : 0),
        uTail: Math.sin(t * (cheer ? 24 : 8)) * (this.anim === 'sleep' ? 0.04 : 0.3),
        uPaw: (cheer ? Math.sin(t * 13) * 0.3 : this.anim === 'look' ? Math.sin(t * 6) * 0.22 : 0) + (walking ? Math.sin(this.phase) * 0.2 : Math.sin(t * 1.9) * 0.05),
        uSquash: p.squash * 1.25 + pop + (wantRest ? Math.sin(t * 1.7) * 0.012 : 0),
        uRoll: s * (this.bend * 0.17 + p.pitch * 0.45) + p.roll,
      });
      d.mesh.renderOrder = 100 + this.pos.z * 10; // quem está mais perto aparece na frente
      d.mesh.position.y = this.jump ? 0 : Math.max(0, p.y);
    }
    const high = this.pos.y - (this.ground ?? 0);
    this.shade.position.y = 0.02 - this.pos.y;
    this.shade.scale.setScalar(clamp(1 - high * 0.32, 0.45, 1));
    this.shade.visible = !(this.pos.y > 0.3 && !this.jump);
  }
}
