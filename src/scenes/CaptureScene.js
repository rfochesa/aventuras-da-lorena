import * as THREE from 'three';
import { FieldScene } from './FieldScene.js';
import { PEN } from './farm/scenery.js';
import { CaptureBrain } from '../games/capture/CaptureBrain.js';
import { castOf } from '../games/capture/phases.js';
import { goatById } from '../data/goats.js';
import { pick } from '../engine/math.js';
import { CaptureHUD } from '../ui/CaptureHUD.js';

const DOOR = { x: 0, z: PEN.z1 };
const WAIT_AT = { x: 1.5, z: PEN.z1 + 1.15 };
const SLOTS = [[-2.5, -6], [2.5, -6], [-0.85, -6], [0.85, -6], [-2.6, -4.7], [2.6, -4.7], [-1.35, -5.1], [1.35, -5.1]].map(([x, z]) => ({ x, z }));

// Atração 1: chamar as cabritinhas e levar todas para o cercado. Sem pressa e sem derrota.
export class CaptureScene extends FieldScene {
  constructor(game, phase, { onWin, onLeave }) {
    super(game, { pen: true });
    this.phase = phase;
    this.onWin = onWin;
    this.view = { y: 7.2, fov: 25, tallFov: 6, lookY: 1.5, lookZ: -1.2, z1: 3.3 };
    this.bounds.z0 = PEN.z1 + 1.1;
    this.lorena.onDuty = true;
    this.lorena.pos.set(-0.3, 0, 1.2);
    this.path = [];
    this.queue = [];
    this.idle = 0;
    this.busy = null;
    this.won = false;

    Object.assign(this.world, {
      lorena: () => this.lorena.pos,
      trail: (brain) => this.trail(this.queue.indexOf(brain)),
      onHop: () => {},
      onIn: () => { game.audio.coin(); this.drawHUD(); },
      onEscape: (b) => { game.audio.bleat(b.goat.info.pitch); this.bubbles.say(b.goat.root, 2.15, 'Esqueci uma coisa! Já volto!', b.goat.info.name); this.lorena.express('oh', 2); },
      onOut: () => this.drawHUD(),
    });

    const open = [[-1.9, 2.9], [1.9, 2.7], [1.15, -1.7], [2, 0.9], [-2, 0.7], [0.3, 3.1]];
    const hide = this.perches.map((p) => ({ x: p.x * 0.86, z: p.z - 0.6 }));
    castOf(phase, game.state.data.collection).forEach(([id, quirk]) => {
      const at = quirk === 'esconde' ? hide.shift() : null, [x, z] = at ? [at.x, at.z] : open.shift();
      this.addGoat(goatById(id), [x, z], CaptureBrain).setup(quirk, at);
    });

    // O cercado inteiro é clicável.
    this.penHit = new THREE.Mesh(new THREE.BoxGeometry(PEN.x1 - PEN.x0, 1.6, PEN.z1 - PEN.z0 + 0.4), new THREE.MeshBasicMaterial({ visible: false }));
    this.penHit.position.set(0, 0.8, (PEN.z0 + PEN.z1) / 2 + 0.2);
    this.gateMark = new THREE.Group(); this.gateMark.position.set(0, 0, PEN.z1);
    this.scene.add(this.penHit, this.gateMark);
    this.gate.set(false);

    this.hud = new CaptureHUD(game, { total: this.brains.length, phase, onWhistle: () => this.whistle(), onPen: () => this.bringIn(), onLeave });
  }

  enter() {
    this.hud.measure();
    this.drawHUD();
    const n = this.brains.length;
    this.bubbles.say(this.lorena.root, 2.75, `Vamos juntar as ${n} cabritinhas!`);
    this.lorena.wave(1.6);
  }

  exit() { this.hud.destroy(); super.exit(); }

  get penned() { return this.brains.filter((b) => b.state === 'presa'); }
  get loose() { return this.brains.filter((b) => b.state === 'solta'); }

  drawHUD() {
    const following = this.queue.length, left = this.loose.length;
    const hint = this.won ? 'Todas em casa!' : this.busy ? 'Isso! Elas estão entrando...'
      : following && left ? 'Chame mais uma ou toque em Cercado'
        : following ? 'Agora toque em Cercado!'
          : 'Toque numa cabritinha para chamar';
    this.hud.draw({ inPen: this.penned.map((b) => b.goat.info.id), following, hint, busy: !!this.busy });
  }

  // ---- Cliques -------------------------------------------------------------

  hover(ray) { return !!this.target(ray) || ray.intersectObject(this.penHit).length > 0; }

  tap(ray) {
    if (this.won) return;
    this.idle = 0;
    const hits = ray.intersectObjects([...this.brains.map((b) => b.goat.hit), this.lorena.hit, this.penHit]);
    // Quem ainda está solta tem prioridade, mesmo com outra na frente.
    const brains = hits.map((h) => this.brains.find((b) => b.goat === h.object.userData.goat)).filter(Boolean);
    const brain = brains.find((b) => b.state === 'solta') || brains[0];
    if (brain?.state === 'solta') return this.call(brain);
    if (hits.some((h) => h.object === this.penHit)) return this.bringIn();
    if (brain) { this.game.audio.bleat(brain.goat.info.pitch, 0.35); brain.goat.say(); this.bubbles.say(brain.goat.root, 2.15, pick(brain.goat.info.lines), brain.goat.info.name); return; }
    if (this.busy) return;
    if (hits.length) { this.lorena.wave(2, true); this.game.audio.click(); return; }
    const p = this.groundPoint(ray);
    if (!p || p.z < PEN.z1) return;
    const to = this.clampPoint(p);
    this.lorena.walkTo(to); this.markGround(to); this.game.audio.click();
  }

  call(brain, byWhistle = false) {
    const { goat } = brain, { info } = goat;
    const answer = brain.called(byWhistle);
    if (!answer) return false;
    this.game.audio.bleat(info.pitch, byWhistle ? 0.25 : 0.5);
    goat.say(0.9);
    if (!byWhistle || answer.text) this.bubbles.say(goat.root, 2.15, answer.text || pick(info.lines), info.name);
    if (answer.comes) {
      this.queue.push(brain);
      this.bubbles.float(goat.root, 1.9, '♥', 'coracao');
      // A Lorena vai ao encontro dela e para um pouco antes.
      if (!this.busy && !byWhistle) {
        const l = this.lorena.pos, dx = l.x - goat.pos.x, dz = l.z - goat.pos.z, d = Math.hypot(dx, dz) || 1;
        if (d > 2.4) this.lorena.walkTo({ x: goat.pos.x + (dx / d) * 1.7, z: goat.pos.z + (dz / d) * 1.7 });
      }
      this.lorena.express('ri', 1.6);
    } else this.lorena.express('uau', 1.8);
    this.drawHUD();
    return true;
  }

  // Apito: vêm as que estão por perto. A dorminhoca nem escuta.
  whistle() {
    if (this.won || this.busy) return;
    this.idle = 0;
    this.game.audio.whistle();
    this.lorena.wave(1.3, true);
    const l = this.lorena.pos;
    const near = this.loose.filter((b) => Math.hypot(b.goat.pos.x - l.x, b.goat.pos.z - l.z) < 3.4).sort((a, b) => a.goat.pos.distanceTo(l) - b.goat.pos.distanceTo(l));
    const came = near.filter((b) => this.call(b, true)).length;
    if (came) this.bubbles.say(this.lorena.root, 2.75, came === 1 ? 'Veio uma!' : `Vieram ${came}!`);
    else this.bubbles.say(this.lorena.root, 2.75, this.loose.some((b) => b.quirk === 'dorme') && this.loose.length === 1 ? 'Essa só acorda com carinho!' : this.loose.length ? 'Nenhuma por perto. Vou chegar mais perto!' : 'Já estão todas comigo!');
    if (!came && this.loose.length) { const g = this.loose[0].goat.pos; this.lorena.waveTime = 0; this.lorena.walkTo({ x: g.x * 0.6, z: g.z + (g.z > 0 ? -1.2 : 1.4) }); }
  }

  // ---- Fila atrás da Lorena ------------------------------------------------

  trail(i) {
    const gap = 1.0 + i * 0.95, l = this.lorena.pos;
    let last = l, sum = 0;
    for (let k = this.path.length - 1; k >= 0; k--) {
      const p = this.path[k], d = Math.hypot(p.x - last.x, p.z - last.z);
      if (sum + d >= gap) { const t = (gap - sum) / d; return { x: last.x + (p.x - last.x) * t, z: last.z + (p.z - last.z) * t }; }
      sum += d; last = p;
    }
    // Sem rastro ainda: fazem uma rodinha em volta dela.
    const a = i * 1.15 + 0.7, side = i % 2 ? -1 : 1, b = this.bounds;
    return { x: Math.min(b.x1, Math.max(b.x0, l.x + Math.sin(a * side) * 1.45)), z: Math.max(b.z0, l.z + 0.35 + Math.abs(Math.cos(a)) * 0.7) };
  }

  // ---- Levar ao cercado ----------------------------------------------------

  bringIn() {
    if (this.busy || this.won) return;
    this.idle = 0;
    if (!this.queue.length) {
      this.game.audio.click();
      this.bubbles.say(this.lorena.root, 2.75, 'Primeiro, chame uma cabritinha!');
      return;
    }
    this.game.audio.click();
    this.busy = this.gateScript();
    this.drawHUD();
  }

  *gateScript() {
    const wait = function* (t) { while (t > 0) t -= yield; };
    const l = this.lorena;
    l.walkTo(WAIT_AT);
    for (let t = 6; t > 0 && l.target; ) t -= yield;
    this.gate.set(true); this.game.audio.gate(true);
    yield* wait(0.35);
    do {
      const group = this.queue.splice(0);
      const taken = this.penned.length;
      group.forEach((b, i) => { b.state = 'entrando'; b.run(b.enter(i * 0.6, DOOR, SLOTS[taken + i])); });
      l.express('ri', 3);
      for (let t = 22; t > 0 && group.some((b) => b.state === 'entrando'); ) t -= yield;
    } while (this.queue.length); // quem foi chamada durante a entrada vai junto
    yield* wait(0.3);
    this.gate.set(false); this.game.audio.gate(false);
    while (!this.gate.closed) yield;
    this.path.length = 0;
  }

  win() {
    this.won = true;
    this.bubbles.point(null);
    this.game.audio.fanfare();
    this.brains.forEach((b) => b.run(b.party()));
    this.lorena.waveTime = 0; this.lorena.wave(5, true);
    this.bubbles.say(this.lorena.root, 2.75, 'Conseguimos! Todas em casa!');
    this.hud.confetti();
    this.after = 2.8;
  }

  // ---- Quadro a quadro -----------------------------------------------------

  update(dt) {
    super.update(dt);
    const l = this.lorena.pos, last = this.path[this.path.length - 1];
    if (!last || Math.hypot(last.x - l.x, last.z - l.z) > 0.12) { this.path.push({ x: l.x, z: l.z }); if (this.path.length > 160) this.path.shift(); }

    if (this.busy && this.busy.next(dt).done) {
      this.busy = null;
      if (this.penned.length === this.brains.length) this.win();
      this.drawHUD();
    }
    if (this.after > 0) { this.after -= dt; if (this.after <= 0) this.onWin(this.phase); }

    // Parada há um tempinho? Uma seta mostra o próximo passo.
    this.idle += dt;
    if (this.won || this.busy || this.idle < 5) this.bubbles.point(null);
    else if (this.loose.length) this.bubbles.point(this.loose[0].goat.root, 1.95);
    else if (this.queue.length) this.bubbles.point(this.gateMark, 1.7);
  }
}
