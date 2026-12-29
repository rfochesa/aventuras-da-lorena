import * as THREE from 'three';
import { Puppet } from '../engine/Puppet.js';
import { sizeOf, texture } from '../engine/art.js';
import { damp, pick, rand } from '../engine/math.js';
import { goatById, HOME_GOATS } from '../data/goats.js';
import { outfitById, outfitChef } from '../data/outfits.js';
import { DISHES, grade, INGREDIENTS, PASS, STAGES } from '../data/recipes.js';
import { Bubbles } from '../ui/Bubbles.js';
import { KitchenHUD } from '../ui/KitchenHUD.js';
import { confetti } from '../ui/confetti.js';

const PLATE = { x: 0, y: -1.02 };
// Onde cada ingrediente pousa no prato.
const SPOTS = [[-0.42, 0.1], [0.42, 0.1], [0, 0.3], [0, -0.08], [-0.72, 0.28], [0.72, 0.28]];
const CHEF = { art: 'chef_lorena', px: 178, x: -1.32, y: -0.24, bones: { foot: [215, 372], neck: [225, 200], head: { below: 190, x0: 20, x1: 335 }, dome: [230, 110, 110] } };
const JUDGES = {
  pipoca: { neck: [118, 178], head: { below: 172 }, dome: [128, 105, 90], ears: [{ from: [78, 125], to: [12, 160], r: 34 }, { from: [190, 95], to: [228, 118], r: 26 }] },
  pacoca: { neck: [104, 178], head: { below: 172 }, dome: [100, 105, 88], ears: [{ from: [40, 88], to: [6, 62], r: 26 }, { from: [155, 125], to: [198, 172], r: 34 }] },
  soneca: { neck: [118, 178], head: { below: 172 }, dome: [112, 105, 88], ears: [{ from: [52, 135], to: [10, 178], r: 32 }, { from: [170, 88], to: [198, 105], r: 24 }] },
  fofoca: { neck: [92, 178], head: { below: 172 }, dome: [98, 105, 88], ears: [{ from: [42, 85], to: [8, 98], r: 26 }, { from: [160, 125], to: [222, 180], r: 36 }] },
};
const LIKE = ['MÉÉÉ! Que delícia!', 'Essa chef está de parabéns!', 'Eu comeria mais cinco pratos!', 'Quero repetir!', 'Lambi até o prato!'];

// Atração 2: escolher um prato, montar com toques e ouvir as juradas. Nota 9 ou 10 passa de fase.
export class KitchenScene {
  constructor(game, stage, { onPass, onLeave }) {
    this.game = game;
    this.stage = stage;
    this.onPass = onPass;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#e9c88c');
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    this.camera.position.z = 20;
    this.bubbles = new Bubbles();
    this.t = 0;
    this.items = [];
    this.chosen = [];
    this.script = null;
    this.tries = 0;

    this.wall = this.picture('cozinha', 12.5, 0);
    this.wall.position.set(0.35, 2.12, -5);
    this.wall.material.map = texture('cozinha').clone();
    this.cloth = this.picture('toalha', 14, 50);
    this.cloth.position.set(0, -1.12, -1);
    // A madeira da mesa, embaixo da toalha.
    const wood = new THREE.Mesh(new THREE.PlaneGeometry(60, 6), new THREE.MeshBasicMaterial({ color: '#8f5a2c', depthTest: false, toneMapped: false }));
    wood.position.set(0, -4.6, -2); wood.renderOrder = 49; this.scene.add(wood);
    // O cenário continua para os lados em telas largas.
    for (const [m, w] of [[this.wall, 12.5], [this.cloth, 14]]) for (const s of [-1, 1]) {
      const side = new THREE.Mesh(m.geometry, m.material); side.scale.x = -1; side.position.x = s * (w - 0.01); side.renderOrder = m.renderOrder;
      m.material.side = THREE.DoubleSide; m.add(side);
    }

    const outfit = outfitById(game.state.data.outfit), look = outfit.price === 0 ? CHEF : outfitChef(outfit, sizeOf), chef = new Puppet(look.art, look.bones, look.px);
    chef.mesh.position.set(CHEF.x + (look === CHEF ? 0 : 0.12), CHEF.y + (look === CHEF ? 0 : 0.2), -3); chef.mesh.renderOrder = 10;
    this.chef = { puppet: chef, root: this.anchor(CHEF.x - 0.05, 1.95), nod: 0, joy: 0 };
    this.scene.add(chef.mesh);
    this.judges = HOME_GOATS.map((info, i) => {
      const [w, h] = sizeOf(`chef_${info.id}`), px = 188, p = new Puppet(`chef_${info.id}`, { foot: [w / 2, h - 6], ...JUDGES[info.id] }, px);
      // Duas fileiras: assim as quatro cabem na tela do celular.
      const back = i % 2 === 0, x = [0.5, 0.98, 1.46, 1.9][i], y = back ? 0.52 : -0.28;
      p.mesh.position.set(x, y, back ? -3.5 : -2.5); p.mesh.renderOrder = back ? 6 : 14;
      this.scene.add(p.mesh);
      return { info, puppet: p, x, y, back, root: this.anchor(x, y + 1.15), joy: 0, talk: 0, sad: 0, phase: rand(0, 6) };
    });
    this.plate = this.picture('prato', 1.95, 60); this.plate.position.set(PLATE.x, PLATE.y, 0);
    this.dish = this.picture('prato', 2.1, 80); this.dish.visible = false;
    this.lid = this.picture('tampa', 1.95, 90); this.lid.position.set(PLATE.x, 6, 1); this.lid.visible = false;

    this.hud = new KitchenHUD(game, { stage, total: STAGES.length, onLeave });
  }

  anchor(x, y) { const o = new THREE.Object3D(); o.position.set(x, y, 0); this.scene.add(o); return o; }

  picture(name, width, order) {
    const [w, h] = sizeOf(name);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * h) / w), new THREE.MeshBasicMaterial({ map: texture(name), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    m.renderOrder = order; this.scene.add(m);
    return m;
  }

  enter() { this.offer(); }
  exit() {
    this.hud.destroy(); this.bubbles.destroy(); this.wall.material.map.dispose();
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
  }

  // ---- Rodada --------------------------------------------------------------

  offer() {
    this.clear();
    const stage = STAGES[this.stage];
    this.hud.choose(stage, this.game.state.data.dishes, (id) => { this.game.audio.click(); this.start(id); });
    this.bubbles.say(this.chef.root, 0.1, stage.dishes.length > 1 ? pick(['Hoje eu cozinho para vocês!', 'Quem está com fome?']) : 'Agora é a minha especialidade!');
    this.chef.joy = 1.5;
  }

  start(id, again) {
    const before = again ? this.chosen : [];
    this.clear();
    this.id = id;
    const d = DISHES[id];
    // Sempre seis opções, em ordem sorteada.
    const options = [...d.needs, ...d.extras].map((i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    this.hud.build(id, options, { onToggle: (i) => this.toggle(i), onConfirm: () => this.confirm() });
    // Na nova tentativa o prato volta como estava, para ela só corrigir.
    before.forEach((i) => this.toggle(i, true));
    const j = pick(this.judges);
    if (again) return this.speak(j, again.missing.length ? `Lembra? ${this.lack(again.missing[0])}` : 'Agora tira o que não combina!');
    this.speak(j, pick([`Hoje queremos ${d.name.toLowerCase()}!`, `Oba! ${d.name}!`, `Méé! Capricha, Lorena!`]));
  }

  clear() {
    this.items.forEach((i) => { this.scene.remove(i.mesh); i.mesh.geometry.dispose(); i.mesh.material.dispose(); });
    this.items = []; this.chosen = [];
    this.dish.visible = this.lid.visible = false; this.plate.visible = true;
    this.judges.forEach((j) => { j.sad = 0; });
    this.script = null;
  }

  toggle(i, quiet) {
    if (this.script) return;
    if (this.chosen.includes(i)) {
      this.chosen = this.chosen.filter((c) => c !== i);
      const item = this.items.find((o) => o.id === i); item.leaving = true;
      this.game.audio.hop();
    } else {
      const used = this.items.filter((o) => !o.leaving).map((o) => o.spot), spot = SPOTS.findIndex((_, k) => !used.includes(k));
      const mesh = this.picture(`i_${i}`, 0.62, 70 + [2, 3, 0, 5, 1, 1][spot]);
      mesh.position.set(PLATE.x + SPOTS[spot][0], -3.2, 0);
      this.items.push({ id: i, mesh, spot, t: 0, from: mesh.position.clone() });
      this.chosen.push(i);
      if (quiet) return this.hud.mark(this.chosen);
      this.game.audio.click();
      if (INGREDIENTS[i][2]) { this.speak(pick(this.judges), pick(['Méé? Tem certeza?', 'Isso é de comer?', 'Hum... esquisito!'])); } else this.chef.nod = 0.6;
    }
    this.hud.mark(this.chosen);
  }

  confirm() {
    if (this.script || !this.chosen.length) return;
    this.game.audio.click();
    this.script = this.serve();
  }

  speak(j, text, time = 1.1) {
    j.joy = Math.max(j.joy, 0.7); j.talk = time;
    this.game.audio.bleat(j.info.pitch, 0.35);
    this.bubbles.say(j.root, 0.12, text, j.info.name);
  }

  *serve() {
    const wait = function* (t) { while (t > 0) t -= yield; };
    const { audio } = this.game, d = DISHES[this.id], result = grade(d, this.chosen);
    result.passed = result.score >= PASS;
    this.hud.cooking(this.id);
    // A tampa desce, treme com o vapor e sobe mostrando o prato pronto.
    this.lid.visible = true;
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 2.2); this.lid.position.y = 3.4 + (PLATE.y + 0.5 - 3.4) * k * k; }
    audio.tone({ from: 900, to: 700, dur: 0.25, vol: 0.12, type: 'triangle' });
    this.items.forEach((i) => { i.mesh.visible = false; });
    for (let t = 0, puff = 0; t < 2.1;) {
      const dt = yield; t += dt; puff -= dt;
      this.lid.rotation.z = Math.sin(t * 22) * 0.03; this.lid.position.y = PLATE.y + 0.5 + Math.abs(Math.sin(t * 11)) * 0.05;
      if (puff < 0) { puff = 0.3; this.bubbles.float(this.lid, 0.4, '●', 'vapor'); audio.tone({ from: 180, to: 260, dur: 0.08, vol: 0.08, type: 'sine' }); }
    }
    this.lid.rotation.z = 0;
    this.dish.material.map = texture(`prato_${this.id}`); this.dish.position.set(PLATE.x, PLATE.y + 0.3, 0);
    this.dish.visible = true; this.plate.visible = false;
    for (let k = 0; k < 1;) { k = Math.min(1, k + (yield) * 2); this.lid.position.y = PLATE.y + 0.5 + 5 * k * k; }
    this.lid.visible = false;
    audio.coin(); this.chef.joy = 2;
    this.bubbles.say(this.chef.root, 0.1, `Está pronto! ${d.name}!`);
    yield* wait(1.5);

    // Cada jurada prova, comenta e dá a sua nota.
    this.hud.judging(this.judges.map((j) => j.info));
    const talk = this.comments(d, result);
    for (let k = 0; k < this.judges.length; k++) {
      const j = this.judges[k];
      j.taste = 0.7; audio.tone({ from: 320, to: 220, dur: 0.07, vol: 0.12, type: 'square' });
      yield* wait(0.75);
      this.speak(j, talk[k]);
      if (result.passed) j.joy = 2; else j.sad = 1.6;
      this.hud.note(k, result.score);
      yield* wait(2.1);
    }
    this.finish(result);
  }

  lack(i) { const [n, art] = INGREDIENTS[i]; return `${art === 'os' ? 'Faltaram' : 'Faltou'} ${art} ${n.toLowerCase()}!`; }

  // Primeiro contam o que faltou e o que sobrou; o resto é elogio.
  comments(d, { missing, wrong }) {
    const say = [];
    for (const i of wrong) say.push(INGREDIENTS[i][2] || `Quem pôs ${INGREDIENTS[i][0].toLowerCase()} aqui?`);
    for (const i of missing) say.push(`MÉÉÉ! ${this.lack(i)}`);
    const nice = [...LIKE].sort(() => Math.random() - 0.5);
    const out = say.slice(0, 3);
    out.push(d.yum);
    while (out.length < 4) out.push(nice.pop());
    return out;
  }

  finish(result) {
    const { state, audio } = this.game, { dishes } = state.data;
    this.tries += 1;
    state.update({ dishes: { ...dishes, [this.id]: Math.max(dishes[this.id] || 0, result.score) } });
    if (result.passed) {
      audio.fanfare(); confetti(this.hud.node);
      this.judges.forEach((j) => { j.joy = 5; }); this.chef.joy = 5;
      this.bubbles.say(this.chef.root, 0.1, 'Grazie, minhas lindezas!');
      this.verdict = result;
      this.onPass(this.stage, this);
    } else {
      audio.hop();
      this.bubbles.say(this.chef.root, 0.1, 'Sem problema! Vamos de novo!');
      this.hud.verdict(result, [['Tentar de novo', () => this.start(this.id, result)], ['Outro prato', () => this.offer(), true]]);
    }
  }

  // ---- Cliques -------------------------------------------------------------

  who(ray) {
    const { x, y } = ray.ray.origin;
    if (Math.hypot(x - PLATE.x, (y - PLATE.y) * 1.5) < 0.95) return { plate: true };
    const j = [...this.judges].sort((a, b) => a.back - b.back).find((g) => Math.abs(x - g.x) < 0.46 && y > g.y && y < g.y + 1.2);
    if (j) return { judge: j };
    return Math.abs(x - CHEF.x) < 0.9 && y > CHEF.y && y < 1.9 ? { chef: true } : null;
  }

  hover(ray) { return !!this.who(ray); }

  tap(ray) {
    const w = this.who(ray);
    if (!w || this.script) return;
    if (w.judge) this.speak(w.judge, pick(w.judge.info.lines));
    else if (w.chef) { this.chef.joy = 1.5; this.game.audio.click(); this.bubbles.say(this.chef.root, 0.1, pick(['Cozinha é amor!', 'Mais um pouquinho de queijo?', 'Mamma mia!'])); }
    else if (this.items.length) {
      // Tocar no ingrediente do prato também o devolve.
      const { x, y } = ray.ray.origin, near = this.items.filter((i) => !i.leaving).sort((a, b) => Math.hypot(a.mesh.position.x - x, a.mesh.position.y - y) - Math.hypot(b.mesh.position.x - x, b.mesh.position.y - y))[0];
      if (near && this.hud.buttons) this.toggle(near.id);
    }
  }

  // ---- Quadro a quadro -----------------------------------------------------

  update(dt) {
    this.t += dt;
    const t = this.t;
    if (this.script?.next(dt).done) this.script = null;

    for (const i of [...this.items]) {
      const [sx, sy] = SPOTS[i.spot], to = { x: PLATE.x + sx, y: PLATE.y + sy + 0.2 };
      if (i.leaving) {
        i.mesh.position.y -= dt * 7; i.mesh.scale.multiplyScalar(1 - dt * 2);
        if (i.mesh.position.y < -3.4) { this.scene.remove(i.mesh); i.mesh.geometry.dispose(); i.mesh.material.dispose(); this.items.splice(this.items.indexOf(i), 1); }
        continue;
      }
      // Pula do balcão para o prato num arco.
      i.t = Math.min(1, i.t + dt * 2.3);
      const k = i.t;
      i.mesh.position.x = i.from.x + (to.x - i.from.x) * k;
      i.mesh.position.y = i.from.y + (to.y - i.from.y) * k + Math.sin(k * Math.PI) * 0.9;
      i.mesh.rotation.z = Math.sin(k * Math.PI) * 0.5;
      const land = k === 1 ? (i.settle = Math.min(1, (i.settle || 0) + dt * 4)) : 0, squash = k === 1 ? Math.sin(land * Math.PI) * 0.14 : 0;
      i.mesh.scale.set(1 + squash, 1 - squash, 1);
    }

    const c = this.chef, cp = c.puppet;
    c.joy = Math.max(0, c.joy - dt); c.nod = Math.max(0, c.nod - dt);
    const glad = Math.min(1, c.joy * 2);
    cp.set({
      uHead: Math.sin(t * 0.9) * 0.02 + glad * Math.sin(t * 6) * 0.035 + Math.sin(c.nod * 10) * 0.03, uYaw: Math.sin(t * 0.6) * 0.3, uNod: Math.sin(t * 0.8) * 0.15,
      uSquash: Math.sin(t * 2) * 0.006 + glad * Math.sin(t * 9) * 0.012, uRoll: Math.sin(t * 0.7) * 0.008 + glad * Math.sin(t * 4.5) * 0.018,
    });

    for (const j of this.judges) {
      j.joy = Math.max(0, j.joy - dt); j.talk = Math.max(0, j.talk - dt); j.sad = Math.max(0, j.sad - dt); j.taste = Math.max(0, (j.taste || 0) - dt);
      const s = t + j.phase, joy = Math.min(1, j.joy * 2);
      j.hopY = damp(j.hopY || 0, joy * Math.abs(Math.sin(s * 6)) * 0.13 - (j.taste > 0 ? 0.12 : 0) - (j.sad > 0 ? 0.05 : 0), 18, dt);
      j.puppet.mesh.position.y = j.y + j.hopY;
      j.root.position.y = j.y + 1.15;
      j.puppet.set({
        uHead: Math.sin(s * 1.1) * 0.035 + joy * Math.sin(s * 9) * 0.06 + (j.taste > 0 ? Math.sin(t * 16) * 0.08 : 0) + (j.sad > 0 ? Math.sin(s * 7) * 0.07 : 0),
        uYaw: Math.sin(s * 0.6) * 0.45, uNod: j.talk > 0 ? Math.sin(t * 26) * 0.35 : j.taste > 0 ? 0.9 : Math.sin(s * 0.8) * 0.15,
        uEar: Math.sin(s * 2) * 0.05 + joy * Math.sin(s * 14) * 0.18 - (j.sad > 0 ? 0.25 : 0), uSquash: Math.sin(s * 2.3) * 0.008,
      });
    }
    this.bubbles.update(this.camera);
  }

  resize(w, h, { top, bottom }) {
    const free = Math.max(120, h - top - bottom);
    // Cabe a largura das personagens ou a altura da cena, o que apertar primeiro.
    const u = Math.max(4.75 / w, 4.3 / free), mid = 0.55, cy = top + free / 2, c = this.camera;
    c.left = (-w / 2) * u; c.right = (w / 2) * u;
    c.top = mid + cy * u; c.bottom = mid - (h - cy) * u;
    c.updateProjectionMatrix();
    this.bubbles.top = top / 0.75;
  }
}
