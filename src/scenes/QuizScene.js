import * as THREE from 'three';
import { Puppet } from '../engine/Puppet.js';
import { sizeOf, texture } from '../engine/art.js';
import { damp, pick, rand } from '../engine/math.js';
import { PUPPETS } from '../data/puppets.js';
import { outfitById, outfitChef, QUIZ_FARM } from '../data/outfits.js';
import { draw, newRound, ROUND } from '../data/questions.js';
import { Bubbles } from '../ui/Bubbles.js';
import { QuizHUD } from '../ui/QuizHUD.js';
import { confetti } from '../ui/confetti.js';

const HOST = { art: 'q_apresenta', px: 278, x: -1.32, y: 0.42, bones: { foot: [175, 452], neck: [168, 262], head: { below: 250, not: [170, 236, 260, 400] }, dome: [228, 160, 140], ears: [{ from: [120, 190], to: [8, 226], r: 46 }, { from: [306, 150], to: [368, 188], r: 34 }] } };
const GOLD = { art: 'q_dourada', px: 318, x: 0.02, y: 0.62, bones: { foot: [165, 474], neck: [148, 246], head: { below: 238 }, dome: [150, 170, 120], ears: [{ from: [66, 130], to: [22, 118], r: 34 }, { from: [232, 150], to: [326, 182], r: 40 }], paw: { at: [76, 284], x1: 92, y0: 218, y1: 306 } } };
// Plateia vista de trás. "side" é o lado para onde o desenho olha.
const CROWD = {
  rosa: { side: 1, neck: [112, 132], below: 126, dome: [122, 76, 74], ears: [{ from: [70, 80], to: [14, 118], r: 34 }] },
  amarelo: { side: 1, neck: [96, 116], below: 110, dome: [96, 62, 66], ears: [{ from: [48, 52], to: [8, 86], r: 34 }, { from: [140, 48], to: [184, 78], r: 32 }] },
  azul: { side: -1, neck: [80, 138], below: 130, dome: [82, 72, 72], ears: [] },
  oculos: { side: -1, neck: [84, 134], below: 126, dome: [70, 70, 66], ears: [{ from: [112, 70], to: [158, 122], r: 28 }] },
  escura: { side: -1, neck: [86, 140], below: 132, dome: [76, 74, 70], ears: [{ from: [106, 76], to: [112, 140], r: 26 }] },
  laranja: { side: -1, neck: [82, 128], below: 122, dome: [66, 64, 60], ears: [{ from: [104, 74], to: [108, 128], r: 22 }] },
};
const YES = ['MÉÉÉ! Acertou!', 'Que inteligência!', 'Essa Lorena sabe tudo!', 'Muito bem, chef!', 'Eu sabia que você sabia!'];
const OOPS = ['Mé-hé-hé! Quase!', 'Hi hi hi! Essa foi por pouco!', 'Mé-hé! Eu também errei essa!'];
const SURE = ['É a letra', 'Eu digo letra', 'Vou de letra', 'Só pode ser a letra'];
const OHNO = ['Ai, ai, ai!', 'Ora, essa!', 'Me enganei!'];
const HERS = ['Deixa eu pensar...', 'Essa eu acho que sei!', 'Vamos lá, cabritada!'];
const CHEER = ['Vai, Lorena!', 'Méé! Você consegue!', 'Eu acho que é a A... ou a B... ou a C!', 'Capricha, Lorena!', 'Pensa com calma!', 'Dá licença, quero ver!'];

// Atração 3: dez perguntas seguidas. Errou, a plateia ri e a rodada recomeça com outras perguntas.
export class QuizScene {
  constructor(game, { onWin, onLeave }) {
    this.game = game;
    this.onWin = onWin;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#2a1068');
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    this.camera.position.z = 20;
    this.bubbles = new Bubbles();
    this.t = 0;
    this.script = null;
    this.laughing = 0;

    const W = 11;
    this.stage = this.picture('palco', W, 0);
    this.stage.material.side = THREE.DoubleSide;
    this.stage.position.set(0, 0.3 + (W / 1500) * (900 - 565), -5);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(this.stage.geometry, this.stage.material); m.scale.x = -1; m.position.x = s * (W - 0.01); this.stage.add(m); }
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(60, 6), new THREE.MeshBasicMaterial({ color: '#2a1068', depthTest: false, toneMapped: false }));
    pit.position.set(0, -3.75, -4); pit.renderOrder = 1; this.scene.add(pit);
    this.curtains = [-1, 1].map((s) => { const m = this.picture('cortina', 2.0, 30); m.material.side = THREE.DoubleSide; m.scale.x = -s; m.userData.side = s; return m; });
    this.sign = this.picture('q_placa', 2.3, 4); this.sign.position.set(0.04, 2.0, 0);
    this.cards = [0, 1, 2].map((i) => { const m = this.picture('q_carta', 0.72, 5 + i); m.material.side = THREE.DoubleSide; return m; });

    this.host = this.actor(HOST, 1.0);
    this.lorena = this.contestant();
    // A Cabrita Dourada só aparece quando ela pede a Dica: chega voando numa nuvem.
    this.gold = this.actor(GOLD, 1.0); this.gold.puppet.mesh.renderOrder = 18; this.gold.puppet.mesh.visible = false; this.gold.near = 0; this.gold.stay = 0; this.gold.from = 1;
    this.cloud = this.picture('nuvem1', 1.5, 19); this.cloud.visible = false;
    this.side = pick([-1, 1]); // de que lado vem o próximo Pulo
    for (const a of [HOST, { x: 1.36 }]) { const m = this.picture('pulpito', 1.42, 16); m.position.set(a.x, 0.42, 0); }

    // Duas fileiras de plateia, que continuam para os lados em telas largas.
    const names = Object.keys(CROWD);
    this.crowd = [];
    for (const [row, y, gap, from, order] of [[0, -1.02, 0.98, -11, 40], [1, -1.62, 0.98, -10.5, 60]]) for (let i = 0; i < (row ? 22 : 23); i++) {
      const x = (from + i) * gap, k = names[(i * (row ? 5 : 1) + row * 3 + 4) % 6], c = CROWD[k], art = `q_${k}${(i + row) % 2 ? '2' : ''}`, [w, h] = sizeOf(art);
      const p = new Puppet(art, { foot: [w / 2, h - 4], neck: c.neck, head: { below: c.below }, dome: c.dome, ears: c.ears }, 206);
      p.mesh.renderOrder = order; p.mesh.position.set(x, y, 0); p.set({ uFlip: (x < -0.1 ? 1 : -1) * c.side });
      this.scene.add(p.mesh);
      const seat = this.picture('cadeira', 0.96, order + 5); seat.position.set(x, y + 0.06, 0); p.mesh.visible = false;
      this.crowd.push({ puppet: p, x, y, row, root: this.anchor(x, y + 0.85), joy: 0, talk: 0, laugh: 0, up: 0, phase: rand(0, 6), pitch: rand(0.8, 1.45) });
    }
    this.jumper = new Puppet('pipoca', PUPPETS.pipoca.bones, 210, 'pipoca_pisca');
    this.jumper.mesh.renderOrder = 38; this.jumper.mesh.visible = false; this.scene.add(this.jumper.mesh);
    this.hud = new QuizHUD(game, { onLeave });
  }

  anchor(x, y) { const o = new THREE.Object3D(); o.position.set(x, y, 0); this.scene.add(o); return o; }
  actor(d, pitch) {
    const p = new Puppet(d.art, d.bones, d.px); p.mesh.position.set(d.x, d.y, 0); p.mesh.renderOrder = 12; this.scene.add(p.mesh);
    return { puppet: p, x: d.x, y: d.y, root: this.anchor(d.x, 0.78), below: true, joy: 0, talk: 0, laugh: 0, up: 0, pitch };
  }

  // A Lorena, com a roupa que estiver usando, virada para a apresentadora.
  contestant() {
    const x = 1.36, outfit = outfitById(this.game.state.data.outfit), a = { x, root: this.anchor(x, 0.78), below: true, joy: 0, talk: 0, laugh: 0, up: 0, face: 'sorri', faceTime: 2, faces: {} };
    const add = (art, bones, px, order) => { const p = new Puppet(art, bones, px); p.mesh.renderOrder = order; this.scene.add(p.mesh); return p; };
    if (outfit.price !== 0) {
      const d = outfitChef(outfit, sizeOf);
      a.y = 0.8; a.parts = [add(d.art, d.bones, 268, 12)];
      return a;
    }
    const { body, px, foot, neck, ear, zoom, heads } = QUIZ_FARM;
    a.y = 0.42; a.parts = [add(body, { foot, neck }, px, 12)];
    for (const [name, [art, ex, ey]] of Object.entries(heads)) {
      const at = ([u, v]) => [ex + (u - ear[0]) / zoom, ey + (v - ear[1]) / zoom], [w, h] = sizeOf(art);
      a.parts.push(a.faces[name] = add(art, { foot: at(foot), neck: at(neck), head: { below: h + 40 }, dome: [w * 0.55, h * 0.55, w * 0.45] }, px / zoom, 13));
    }
    return a;
  }

  express(name, time) { this.lorena.face = name; this.lorena.faceTime = time; }

  picture(name, width, order) {
    const [w, h] = sizeOf(name);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * h) / w), new THREE.MeshBasicMaterial({ map: texture(name), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    m.renderOrder = order; this.scene.add(m);
    return m;
  }

  enter() { this.newRound(); this.say(this.host, 'Boa noite! Começou o Quiz das Cabritinhas!'); this.crowd.forEach((c) => { c.joy = rand(0.6, 1.8); }); }
  exit() {
    this.hud.destroy(); this.bubbles.destroy();
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  }

  // ---- Rodada --------------------------------------------------------------

  newRound() {
    const { state } = this.game, h = state.data.helps;
    // Toda rodada começa com três Pulos, uma Dica e uma Cartas; os Pulos ganhos a mais ficam guardados.
    state.update({ helps: { dica: 1, pulo: Math.max(3, h.pulo), cartas: 1 } });
    this.themes = newRound(); this.used = []; this.at = 0;
    this.ask();
  }

  ask() {
    const { state } = this.game, theme = this.themes[this.at];
    this.q = draw(theme, state.data.quizSeen, this.used);
    this.used.push(this.q.id);
    state.update({ quizSeen: [...state.data.quizSeen.filter((id) => id !== this.q.id), this.q.id].slice(-110) });
    this.right = this.q.options.indexOf(this.q.right);
    this.chosen = null; this.spent = []; this.out = []; this.script = null;
    this.hud.ask(this.at, this.q, state.data.helps, { onPick: (i) => this.choose(i), onConfirm: () => this.confirm(), onHelp: (id) => this.help(id) });
  }

  choose(i) {
    if (this.script) return;
    this.chosen = this.chosen === i ? null : i;
    this.game.audio.click();
    this.hud.mark(this.chosen);
  }

  help(id) {
    const { state, audio } = this.game, { helps } = state.data;
    if (this.script || !helps[id] || this.spent.includes(id)) return;
    state.update({ helps: { ...helps, [id]: helps[id] - 1 } });
    this.spent.push(id);
    this.hud.helps(state.data.helps, this.spent);
    audio.click();
    this.script = this[id]();
  }

  *wait(t) { while (t > 0) t -= yield; }

  // Cabrita Dourada: brilha, acena e conta a dica.
  *dica() {
    const { audio } = this.game;
    this.gold.from = -this.gold.from; this.gold.stay = 6; this.gold.joy = 4; this.gold.wave = 5; this.express('uau', 2.5);
    this.say(this.host, 'Lá vem a Cabrita Dourada!');
    [660, 880, 1100, 1320].forEach((f, i) => audio.tone({ from: f, at: audio.ctx?.currentTime + i * 0.08, dur: 0.3, vol: 0.09, type: 'triangle' }));
    for (let i = 0; i < 6; i++) setTimeout(() => this.bubbles.float(this.gold.root, rand(0.1, 1), '★', 'brilho'), i * 160);
    yield* this.wait(1.1);
    this.hud.hint(this.q.hint);
    this.say(this.gold, 'Psiu! Eu te ajudo!');
  }

  // Pulo da Cabrita: a Pipoca atravessa o palco num salto e a pergunta é trocada.
  *pulo() {
    const { audio } = this.game, p = this.jumper, H = this.half + 0.8, x1 = Math.min(H, 4), dir = this.side;
    this.side = -dir; this.gold.stay = 0;
    this.hud.lock(); this.say(this.host, 'Lá vem a Pipoca! Pula essa!');
    yield* this.wait(0.4);
    p.mesh.visible = true; this.express('uau', 2.2); audio.bleat(1.25, 0.35); audio.tone({ from: 240, to: 900, dur: 0.6, vol: 0.12 });
    for (let k = 0; k < 1;) {
      k = Math.min(1, k + (yield) * 0.62);
      const up = Math.sin(k * Math.PI);
      p.mesh.position.set(dir * (-x1 + 2 * x1 * k), -0.75 + up * 1.75, 0);
      p.set({ uRoll: (0.5 - k) * 0.9, uEar: Math.sin(k * 20) * 0.25, uFlip: dir, uSquash: up * 0.06, uTail: Math.sin(k * 30) * 0.3 });
    }
    p.mesh.visible = false; audio.hop();
    this.ask();
    this.say(this.host, 'Pergunta nova! Você continua na mesma casa.');
    yield* this.wait(0.1);
  }

  // Cartas da Cabrita: três cartas giram e uma resposta errada some.
  *cartas() {
    const { audio } = this.game, wrong = pick([0, 1, 2].filter((i) => i !== this.right));
    this.hud.lock(); this.say(this.host, 'As cartas vão tirar uma errada!');
    for (let t = 0, tick = 0; t < 1.6;) { const dt = yield; t += dt; tick -= dt; this.fan = Math.min(1, t * 3); this.whirl = t; if (tick < 0) { tick = 0.16; audio.tone({ from: 500 + t * 300, dur: 0.05, vol: 0.08, type: 'triangle' }); } }
    this.lost = wrong; audio.tone({ from: 700, to: 180, dur: 0.35, vol: 0.12 });
    this.hud.lock(false); this.out = [wrong];
    this.hud.helps(this.game.state.data.helps, this.spent); this.hud.remove(wrong);
    if (this.chosen === wrong) this.chosen = null;
    this.hud.mark(this.chosen);
    this.say(this.host, `A letra ${'ABC'[wrong]} saiu!`);
    for (let t = 0; t < 0.9;) { t += yield; this.drop = t; }
    for (; this.fan > 0;) this.fan = Math.max(0, this.fan - (yield) * 3);
    this.lost = null; this.drop = 0;
  }

  confirm() {
    if (this.chosen == null) return;
    if (this.script) { this.settle(); }
    this.game.audio.click();
    this.hud.lock();
    this.script = this.judge();
  }

  settle() { this.fan = 0; this.lost = null; this.drop = 0; }

  *judge() {
    const { audio, state } = this.game, ok = this.chosen === this.right;
    this.gold.stay = 0;
    this.lorena.joy = 0.6;
    this.say(this.lorena, `${pick(SURE)} ${'ABC'[this.chosen]}!`, false);
    // Um suspense curtinho, com a plateia quieta.
    for (let i = 0; i < 3; i++) { audio.tone({ from: 330 + i * 60, dur: 0.12, vol: 0.1, type: 'triangle' }); yield* this.wait(0.4); }
    this.hud.reveal(this.right, this.chosen);
    if (!ok) { yield* this.oops(); return; }
    this.at += 1;
    state.setRecord('quiz', this.at);
    const won = this.at === ROUND;
    this.crowd.forEach((c) => { c.joy = rand(2.2, 3.2) + (won ? 4 : 0); });
    this.host.joy = this.lorena.joy = 2 + (won ? 4 : 0); this.express('ri', won ? 6 : 2.6);
    audio.coin(); this.voices(3, 0.28);
    this.say(this.host, won ? 'DEZ DE DEZ! Viva a Lorena!' : pick(YES), false);
    if (won) { audio.fanfare(); confetti(this.hud.node); }
    let extra = '';
    if (this.at === ROUND / 2) {
      const { helps } = state.data;
      state.update({ helps: { ...helps, pulo: helps.pulo + 1 } });
      extra = ' Metade do caminho: você ganhou mais um Pulo!';
    }
    yield* this.wait(0.5);
    if (won) this.hud.result('Você acertou as dez!', 'A plateia está de pé!', 'Receber o prêmio', () => this.onWin());
    else this.hud.result('Certa resposta!', `${this.at === 1 ? 'Já é 1 acerto' : `Já são ${this.at} acertos`}.${extra}`, 'Próxima pergunta', () => this.ask());
  }

  *oops() {
    const { audio } = this.game, n = this.at;
    this.crowd.forEach((c) => { c.laugh = rand(3.2, 4.4); });
    this.host.laugh = 3; this.express('oh', 1.9);
    setTimeout(() => this.lorena && this.express('ri', 2.5), 1900);
    this.say(this.lorena, pick(OHNO), false);
    // As da frente riem primeiro, e a risada se espalha.
    [0, 0.25, 0.7, 1.15, 1.7].forEach((w, i) => audio.laugh([1.2, 0.9, 1.45, 1.05, 1.3][i], 0.24, w));
    const near = this.crowd.filter((c) => Math.abs(c.x) < 2.2);
    for (let i = 0; i < 6; i++) setTimeout(() => this.bubbles.float(pick(near).root, 0, pick(['mé-hé-hé!', 'hi hi hi!', 'méé-hé!']), 'riso'), i * 380);
    yield* this.wait(1.1);
    this.say(this.host, pick(OOPS), false);
    yield* this.wait(0.6);
    this.hud.result(`Era a letra ${'ABC'[this.right]}: ${this.q.right}`, n ? `Você acertou ${n}! Vamos recomeçar com perguntas novas.` : 'Vamos recomeçar com perguntas novas.', 'Começar de novo', () => { this.newRound(); this.say(this.host, 'Agora vai! Pergunta número 1!'); });
  }

  voices(n, vol) { for (let i = 0; i < n; i++) this.game.audio.bleat(rand(0.8, 1.5), vol / (1 + i * 0.4), { wait: i * 0.22 }); }

  say(a, text, sound = true) {
    a.talk = 1.4; a.joy = Math.max(a.joy, 0.7);
    if (sound) this.game.audio.bleat(a.pitch, 0.3);
    this.bubbles.say(a.root, 0.05, text, null, a.below);
  }

  // ---- Cliques -------------------------------------------------------------

  who(ray) {
    const { x, y } = ray.ray.origin;
    const c = [...this.crowd].reverse().find((g) => Math.abs(x - g.x) < 0.42 && y > g.y && y < g.y + 0.9);
    if (c) return c;
    return [this.gold, this.host, this.lorena].find((a) => (a !== this.gold || a.near > 0.9) && Math.abs(x - a.x) < (a === this.gold ? 0.5 : 0.7) && y > 0 && y < 2.1) || null;
  }

  hover(ray) { return !!this.who(ray); }

  tap(ray) {
    const a = this.who(ray);
    if (!a || this.script || a.laugh > 0) return;
    a.joy = 1.5;
    this.say(a, a === this.host ? pick(['Leia com calma, sem pressa!', 'Três respostas, só uma certa!']) : a === this.gold ? 'Eu brilho e torço por você!' : a === this.lorena ? pick(HERS) : pick(CHEER), a !== this.lorena);
    if (a === this.lorena) this.express('ri', 1.6);
  }

  // ---- Quadro a quadro -----------------------------------------------------

  update(dt) {
    this.t += dt;
    const t = this.t;
    const running = this.script;
    if (running?.next(dt).done && this.script === running) this.script = null;

    this.sign.rotation.z = Math.sin(t * 0.9) * 0.012; this.sign.scale.setScalar(1 + Math.sin(t * 2.2) * 0.008);
    const fan = this.fan || 0;
    this.cards.forEach((m, i) => {
      const k = i - 1, lost = this.lost === i ? this.drop || 0 : 0;
      m.visible = (i === 1 && this.gold.near < 0.05) || fan > 0.02;
      m.position.set(0.02 + k * 0.62 * fan, 1.05 + Math.sin(t * 1.6 + i) * 0.04 - Math.abs(k) * 0.06 * fan - lost * lost * 3.5, 0);
      m.rotation.set(0, fan * (this.lost == null ? Math.sin((this.whirl || 0) * 9 + i) * 1.2 : 0), Math.sin(t * 1.2) * 0.05 - k * 0.16 * fan + lost * 2);
      m.scale.setScalar(1 - fan * 0.12);
    });

    for (const a of [this.host, this.gold]) {
      a.joy = Math.max(0, a.joy - dt); a.talk = Math.max(0, a.talk - dt); a.laugh = Math.max(0, a.laugh - dt); a.wave = Math.max(0, (a.wave || 0) - dt);
      const s = t + (a === this.gold ? 2 : 0), glad = Math.min(1, a.joy * 2), ha = Math.min(1, a.laugh * 2);
      a.up = damp(a.up, glad * Math.abs(Math.sin(s * 6)) * 0.1, 18, dt);
      a.puppet.mesh.position.y = a.y + a.up;
      if (a === this.gold) this.fly(dt);
      a.puppet.set({
        uHead: Math.sin(s * 0.9) * 0.025 + glad * Math.sin(s * 7) * 0.04 + ha * Math.sin(s * 15) * 0.035, uYaw: Math.sin(s * 0.6) * 0.5, uNod: a.talk > 0 ? Math.sin(t * 24) * 0.5 : Math.sin(s * 0.8) * 0.3,
        uEar: Math.sin(s * 2) * 0.05 + glad * Math.sin(s * 13) * 0.14 + ha * Math.sin(s * 18) * 0.12, uSquash: Math.sin(s * 2) * 0.006 + ha * Math.sin(s * 15) * 0.014,
        uRoll: Math.sin(s * 0.7) * 0.012 + glad * Math.sin(s * 4.5) * 0.02, ...(a === this.gold ? { uPaw: Math.sin(s * 1.4) * 0.08 + (a.wave > 0 ? Math.sin(t * 10) * 0.35 : 0) } : {}),
      });
    }

    const l = this.lorena, happy = Math.min(1, l.joy * 2);
    l.joy = Math.max(0, l.joy - dt); l.talk = Math.max(0, l.talk - dt);
    if ((l.faceTime -= dt) < 0) { if (l.face === 'sorri') this.express('pisca', 0.9); else this.express('sorri', rand(2.5, 5)); }
    l.up = damp(l.up, happy * Math.abs(Math.sin(t * 6)) * 0.07, 18, dt);
    const oh = l.face === 'oh' ? 1 : 0;
    for (const p of l.parts) p.set({ uFlip: -1, uHead: Math.sin(t * 0.95) * 0.03 + happy * Math.sin(t * 7) * 0.05 + oh * Math.sin(t * 5) * 0.06, uYaw: Math.sin(t * 0.55) * 0.35, uNod: l.talk > 0 ? Math.sin(t * 20) * 0.35 : Math.sin(t * 0.8) * 0.15, uSquash: Math.sin(t * 2.1) * 0.006 + happy * Math.sin(t * 12) * 0.012, uRoll: Math.sin(t * 0.7) * 0.01 + happy * Math.sin(t * 4.5) * 0.025 });
    for (const p of l.parts) p.mesh.position.set(l.x, l.y + l.up, 0);
    for (const [name, p] of Object.entries(l.faces)) p.mesh.visible = name === l.face;

    for (const c of this.crowd) {
      c.puppet.mesh.visible = Math.abs(c.x) < this.half + 0.6;
      if (!c.puppet.mesh.visible) continue;
      c.joy = Math.max(0, c.joy - dt); c.talk = Math.max(0, c.talk - dt); c.laugh = Math.max(0, c.laugh - dt);
      const s = t + c.phase, glad = Math.min(1, c.joy * 2), ha = Math.min(1, c.laugh * 1.5), hop = Math.abs(Math.sin(s * 5.2));
      c.up = damp(c.up, glad * hop * 0.36 + ha * Math.abs(Math.sin(s * 9)) * 0.05, 20, dt);
      c.puppet.mesh.position.y = c.y + c.up;
      c.puppet.set({
        uHead: Math.sin(s * 1.1) * 0.04 + ha * (0.1 + Math.sin(s * 17) * 0.09) * Math.sign(c.puppet.u.uFlip.value), uYaw: Math.sin(s * 0.7) * 0.35, uNod: c.talk > 0 ? Math.sin(t * 26) * 0.4 : Math.sin(s * 0.9) * 0.2 + ha * Math.sin(s * 17) * 0.4,
        uEar: Math.sin(s * 2) * 0.05 + glad * Math.sin(s * 11) * 0.3 + ha * Math.sin(s * 17) * 0.16, uSquash: Math.sin(s * 2.1) * 0.008 + glad * (hop - 0.4) * 0.07 + ha * Math.sin(s * 17) * 0.03,
        uRoll: ha * Math.sin(s * 5) * 0.09,
      });
    }
    this.bubbles.update(this.camera);
  }

  // Entrada e saída da Cabrita Dourada, sempre pelos lados e por cima.
  fly(dt) {
    const g = this.gold, m = g.puppet.mesh;
    if (g.stay > 0) g.stay -= dt;
    g.near = Math.max(0, Math.min(1, g.near + (g.stay > 0 ? dt : -dt) / 0.9));
    const k = g.near * g.near * (3 - 2 * g.near), far = 1 - k, bob = Math.sin(this.t * 2.4) * 0.04;
    m.visible = this.cloud.visible = g.near > 0;
    m.position.set(g.x + g.from * far * (Math.min(this.half, 4) + 1), g.y + bob + far * 0.9, 0);
    this.cloud.position.set(m.position.x, m.position.y + 0.12, 0);
  }

  resize(w, h, { top, bottom }) {
    const free = Math.max(110, h - top - bottom), 
      // Tela baixinha: enquadra o palco e uma fileira só, para ninguém ficar minúsculo.
      close = free < 260, u = Math.max(4.35 / w, (close ? 3.25 : 4.12) / free), mid = close ? 0.72 : 0.34, cy = top + free / 2, c = this.camera;
    c.left = (-w / 2) * u; c.right = (w / 2) * u;
    c.top = mid + cy * u; c.bottom = mid - (h - cy) * u;
    c.updateProjectionMatrix();
    this.half = (w / 2) * u;
    // As cortinas vermelhas ficam sempre nas beiradas da tela.
    for (const m of this.curtains) m.position.set(m.userData.side * (Math.min(this.half, 8) - (this.half > 2.9 ? 0.55 : 0.02)), 2.2, 0);
    this.bubbles.top = top / 0.75;
  }
}
