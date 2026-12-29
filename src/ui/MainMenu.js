import { el } from './dom.js';
import { sign } from './sign.js';
import { ATTRACTIONS } from '../data/attractions.js';
import { DECOR } from '../data/decor.js';
import { OUTFITS } from '../data/outfits.js';
import { HOME_GOATS } from '../data/goats.js';

// Tela de abertura: título em cima, três botões grandes embaixo.
export class MainMenu {
  constructor(game, { photos, hud, onChoose }) {
    this.game = game;
    this.top = el('header.topo', {}, sign(), hud.node);
    this.hint = el('p.dica');
    this.cards = el('nav.atracoes', { ariaLabel: 'Atrações' }, ...ATTRACTIONS.map((a) => el(`button.atracao.${a.color}`, { onclick: () => { game.audio.click(); onChoose(a); } },
      el('img', { src: photos[a.id], alt: '', draggable: false }),
      el('span.texto', {}, el('b', {}, a.title), el('small', {}, a.short)))));
    this.bottom = el('div.rodape', {}, this.hint, this.cards);
    this.node = el('div.tela', {}, this.top, this.bottom);
    document.getElementById('ui').append(this.node);
    this.drawHint();
    game.state.onChange(() => this.drawHint());
    new ResizeObserver(() => this.measure()).observe(this.bottom);
    addEventListener('resize', () => this.measure());
    this.measure();
  }

  drawHint() {
    const all = HOME_GOATS.length, n = HOME_GOATS.filter((g) => this.game.state.data.friends.includes(g.id)).length;
    const d = this.game.state.data, news = OUTFITS.some((o) => !d.outfits.includes(o.id) && (o.need ? o.need(d) : o.price <= d.coins)) || DECOR.some((o) => !d.decor.includes(o.id) && o.price <= d.coins);
    this.hint.textContent = news ? 'Já dá para comprar novidade! Toque em Loja'
      : n === 0 ? 'Toque numa cabritinha para fazer carinho'
        : n < all ? `Carinho em ${n} de ${all} cabritinhas. ${all - n === 1 ? 'Falta uma!' : `Faltam ${all - n}!`}`
          : 'Todas são suas amigas! Toque para brincar';
  }

  show(visible) { this.showing = visible; this.node.hidden = !visible; if (visible) this.measure(); }

  measure() {
    if (this.node.hidden) return;
    const short = innerHeight < 520;
    this.game.setInsets({ top: short ? 0 : this.top.offsetHeight * 0.55, bottom: this.bottom.offsetHeight - (short ? 14 : 4) });
  }
}
