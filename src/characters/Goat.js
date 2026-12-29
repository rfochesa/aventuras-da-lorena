import * as THREE from 'three';
import { angleTo, clamp, damp, rand } from '../engine/math.js';

// Movimento e ritmo de uma cabritinha. O desenho fica em PuppetGoat.js. Ela não decide nada sozinha;
// quem decide é o GoatBrain (ou, no futuro, cada minigame).
//
// Animações: idle, walk, run, graze, sleep, look, cheer, sad
// Ações: walkTo passo a passo com stepToward(), jumpTo(), hop()

const REST = { y: 0, pitch: 0, roll: 0, neck: 0, drop: 0, head: 0, yaw: 0, tilt: 0, a: 0, b: 0, c: 0, d: 0, ear: 0, lid: 0, squash: 0, mouth: 0 };

export class GoatBase {
  constructor(info) {
    this.info = info;
    this.root = new THREE.Group();
    this.root.userData.goat = this;
    this.anim = 'idle';
    this.t = rand(0, 10);
    this.phase = 0;
    this.heading = 0;
    this.speed = 0;
    this.pose = { ...REST };
    this.blink = rand(1, 4);
    this.talk = 0;
    this.lookAt = null;      // ponto que ela acompanha com a cabeça
    this.jump = null;
    this.buildModel();
  }

  get pos() { return this.root.position; }

  // ---- Movimento -----------------------------------------------------------

  // Dá um passo na direção (dx, dz). Vira o corpo suavemente.
  step(dx, dz, speed, dt) {
    const want = Math.atan2(dx, dz);
    const turn = angleTo(this.heading, want);
    this.heading += clamp(turn, -5 * dt, 5 * dt);
    const v = speed * clamp(1.15 - Math.abs(turn) / 1.6, 0.12, 1);
    this.pos.x += Math.sin(this.heading) * v * dt;
    this.pos.z += Math.cos(this.heading) * v * dt;
    this.speed = v;
  }

  face(x, z, dt, k = 6) {
    const want = Math.atan2(x - this.pos.x, z - this.pos.z);
    this.heading += angleTo(this.heading, want) * (1 - Math.exp(-k * dt));
  }

  jumpTo(x, y, z, height = 0.7, dur = 0.55) {
    this.jump = { from: this.pos.clone(), to: new THREE.Vector3(x, y, z), height, dur, t: 0 };
  }

  hop(height = 0.55, turn = 0) {
    this.jumpTo(this.pos.x, this.pos.y, this.pos.z, height, 0.36 + height * 0.24);
    this.jump.turn = turn;
  }

  say(time = 0.8) { this.talk = time; }

  // ---- Animação ------------------------------------------------------------

  update(dt) {
    this.t += dt;
    const t = this.t, P = { ...REST, mouth: 0.6 };
    let k = 11;

    switch (this.anim) {
      case 'walk':
      case 'run': {
        const run = this.anim === 'run';
        this.phase += dt * this.speed * (run ? 5.2 : 7);
        const s = Math.sin(this.phase), amp = run ? 0.85 : 0.55;
        if (run) { P.a = -s * amp; P.b = -s * amp * 0.85; P.c = s * amp; P.d = s * amp * 0.85; P.pitch = s * 0.13; P.y = Math.abs(Math.cos(this.phase)) * 0.14; }
        else { P.a = s * amp; P.d = s * amp; P.b = -s * amp; P.c = -s * amp; P.y = Math.abs(s) * 0.045; P.roll = s * 0.035; }
        P.neck = 0.12 + Math.sin(this.phase * 2) * 0.05;
        P.ear = Math.abs(s) * (run ? 0.55 : 0.22);
        k = 20;
        break;
      }
      case 'graze':
        P.neck = 1.25; P.drop = 0.2; P.pitch = 0.16; P.head = 0.2 + Math.sin(t * 7) * 0.05;
        P.a = -0.2; P.b = 0.12; P.mouth = 0.5 + Math.sin(t * 14) * 0.5; k = 5;
        break;
      case 'sleep':
        P.y = -0.33; P.a = P.b = -1.45; P.c = P.d = 1.45; P.neck = 0.75; P.drop = 0.05; P.head = 0.1; P.tilt = 0.25;
        P.lid = 1; P.mouth = 0; P.squash = Math.sin(t * 1.7) * 0.03; P.ear = -0.35; k = 4;
        break;
      case 'cheer':
        P.head = -0.22 + Math.sin(t * 12) * 0.08; P.tilt = Math.sin(t * 9) * 0.16; P.ear = 0.5 + Math.sin(t * 18) * 0.3; P.lid = 1; P.mouth = 0.9;
        break;
      case 'sad':
        P.neck = 0.45; P.head = 0.4; P.ear = -0.6; P.mouth = 0;
        break;
      default:
        P.squash = Math.sin(t * 2.4) * 0.012; P.head = Math.sin(t * 0.9) * 0.05; P.yaw = Math.sin(t * 0.55) * 0.35;
        P.ear = Math.sin(t * 3.1) > 0.93 ? 0.5 : 0;
    }

    if (this.lookAt && this.anim !== 'graze' && this.anim !== 'sleep') {
      const dx = this.lookAt.x - this.pos.x, dz = this.lookAt.z - this.pos.z;
      P.yaw = clamp(angleTo(this.heading, Math.atan2(dx, dz)), -1.1, 1.1);
      P.tilt += 0.1;
      P.head += clamp((this.pos.y + 1.2 - this.lookAt.y) * 0.2, -0.4, 0.3);
    }

    if (this.jump) {
      const j = this.jump;
      j.t = Math.min(1, j.t + dt / j.dur);
      this.pos.lerpVectors(j.from, j.to, j.t);
      this.pos.y += 4 * j.height * j.t * (1 - j.t);
      if (j.turn) this.heading += (j.turn * dt) / j.dur;
      const air = Math.sin(j.t * Math.PI);
      P.a = P.b = -0.9 * air; P.c = P.d = 0.85 * air;
      P.pitch = (j.t - 0.5) * 0.5 * Math.min(1, j.height); P.ear = air * 0.9; P.squash = air * 0.09; P.y = 0; P.neck = 0;
      k = 24;
      if (j.t === 1) { this.jump = null; this.pose.squash = -0.2; this.onLand?.(); }
    }

    if (this.talk > 0) { this.talk -= dt; P.mouth = 0.55 + Math.sin(t * 34) * 0.45; P.head -= 0.12; }

    const p = this.pose;
    for (const key in p) p[key] = damp(p[key], P[key], key === 'squash' ? 13 : k, dt);

    this.applyPose(p, t);

    this.blink -= dt;
    if (this.blink < -0.12) this.blink = rand(1.8, 5);
    this.showBlink(p.lid > 0.5 || this.blink < 0);
  }
}
