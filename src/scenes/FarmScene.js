import { GoatBrain } from '../characters/GoatBrain.js';
import { COLLECTION, goatById, HOME_GOATS } from '../data/goats.js';
import { PRIZES } from '../data/config.js';
import { decorById } from '../data/decor.js';
import { buildDecor } from './farm/decor.js';
import { pick } from '../engine/math.js';
import { FieldScene } from './FieldScene.js';

const HELLO = ['Oi, minhas lindezas!', 'Que dia bonito na fazenda!', 'Quem quer carinho?', 'Cadê essas cabritas?'];

// A fazenda da abertura: cabritinhas à vontade, Lorena passeando e o menu por cima.
export class FarmScene extends FieldScene {
  constructor(game, { onAllFriends }) {
    // As duas últimas da coleção passeiam aqui. Coleção completa ganha bandeirinhas.
    const { collection } = game.state.data;
    super(game, { festive: collection.length === COLLECTION.length });
    this.onAllFriends = onAllFriends;
    const spots = [[-1.75, 2.7], [1.8, 2.9], [1.75, 0.2], [-1.8, 0.1], [0.6, -1.9], [-0.9, -2.2]];
    const team = [...HOME_GOATS, ...collection.slice(-2).map(goatById)];
    team.forEach((info, i) => this.addGoat(info, spots[i], GoatBrain));
    game.state.data.decor.forEach((id) => this.addDecor(id));
  }

  // Em tela larga os enfeites se afastam; no celular em pé ficam juntinhos.
  spread() {
    const k = Math.max(0, Math.min(1, (this.bounds.x1 - 2.4) / 3));
    for (const d of this.decor) { const { x, x2 } = d.info; d.x = x + (x2 - x) * k; d.root.position.x = d.x; }
  }

  resize(...a) { super.resize(...a); this.spread(); }

  // Enfeite novo: aparece crescendo no lugar dele, e as cabritinhas correm para ver.
  addDecor(id, fresh) {
    const d = buildDecor(decorById(id), this.time);
    this.scene.add(d.root); this.decor.push(d); this.spread();
    // Com enfeite na frente, as cabritinhas brincam um pouco mais para trás.
    if (d.z > 0) this.bounds.z1 = this.view.z1 = 2.5;
    if (!fresh) return;
    d.born = 0; d.push = 1; d.root.scale.setScalar(0.01);
    this.game.audio.fanfare();
    this.bubbles.hearts(d.root, 1.2);
    this.bubbles.say(this.lorena.root, 2.75, 'Que lindo! Ficou uma beleza!');
    this.lorena.express('ri', 3);
    this.brains.slice(0, 2).forEach((b) => { if (!b.spot && !b.goat.jump) b.run(b.admire(d)); });
  }

  // Chamado quando a capa sai da frente.
  welcome() {
    this.lorena.wave(3);
    this.bubbles.say(this.lorena.root, 2.75, HELLO[0]);
    // A mais pulante já começa pulando, para a abertura ter vida.
    this.brains[0].run(function* (b) { yield; yield* b.wait(0.5); yield* b.hops(4, 0.75, Math.PI / 2); yield 'fim'; }(this.brains[0]));
  }

  // ---- Cliques -------------------------------------------------------------

  tap(ray) {
    const hit = this.target(ray);
    if (hit?.userData.goat) return this.pet(this.brains.find((b) => b.goat === hit.userData.goat));
    if (hit) {
      this.lorena.wave(2.4, true);
      this.game.audio.click();
      return this.bubbles.say(this.lorena.root, 2.75, pick(HELLO));
    }
    const seen = ray.intersectObjects(this.decor.map((d) => d.hit))[0]?.object.userData.decor;
    if (seen) {
      seen.push = 1; this.game.audio.click(); this.bubbles.hearts(seen.root, 0.9);
      return this.bubbles.say(this.lorena.root, 2.75, pick(seen.info.say));
    }
    const p = this.groundPoint(ray);
    if (!p || p.z < -7) return;
    const to = this.clampPoint(p);
    this.lorena.walkTo(to);
    this.game.audio.click();
    this.markGround(to);
  }

  pet(brain) {
    const { goat } = brain, { info } = goat;
    this.game.audio.bleat(info.pitch);
    goat.say(0.9);
    this.bubbles.say(goat.root, 2.15, pick(info.lines), info.name);
    if (this.lorena.goat === goat) return;
    this.lorena.visit(goat);
    this.lorena.express('ri', 2);
    // O carinho vale já no clique. Ninguém precisa esperar nem acertar de novo.
    if (this.game.state.addFriend(info.id) && HOME_GOATS.every((g) => this.game.state.data.friends.includes(g.id)) && this.game.state.unlock('primeiras-amigas')) {
      this.game.state.addCoins(PRIZES.firstFriends);
      setTimeout(() => this.onAllFriends(), 3200);
    }
    brain.run(brain.greeted(this.lorena, () => this.bubbles.hearts(goat.root, 1.6)));
  }
}
