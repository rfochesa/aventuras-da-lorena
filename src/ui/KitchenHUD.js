import { el, icon } from './dom.js';
import { ART } from '../engine/art.js';
import { DISHES, INGREDIENTS } from '../data/recipes.js';

const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names[0]);

// Painel da cozinha: mostra uma coisa por vez (escolher o prato, montar, ver as notas).
export class KitchenHUD {
  constructor(game, { stage, total, onLeave }) {
    this.game = game;
    this.sound = el('button.chapa.redonda', { onclick: () => { game.audio.toggle(); this.drawSound(); } });
    this.top = el('header.topo.jogo', {},
      el('button.chapa.voltar', { onclick: () => { game.audio.click(); onLeave(); } }, icon('voltar'), el('span', {}, 'Fazenda')),
      el('div.placar', {}, el('small', {}, `Fase ${stage + 1} de ${total}`), this.title = el('p.contagem.menor')),
      this.sound);
    this.panel = el('section.cozinha');
    this.node = el('div.tela', {}, this.top, this.panel);
    document.getElementById('ui').append(this.node);
    this.onResize = () => { this.panel.style.minHeight = ''; this.measure(); };
    addEventListener('resize', this.onResize);
    this.drawSound();
  }

  drawSound() {
    const on = this.game.state.data.sound;
    this.sound.replaceChildren(icon(on ? 'som' : 'mudo'));
    this.sound.ariaLabel = on ? 'Desligar o som' : 'Ligar o som';
  }

  show(...nodes) { this.panel.replaceChildren(...nodes); this.measure(); }

  choose(stage, best, onPick) {
    this.title.textContent = stage.title;
    this.panel.style.minHeight = '';
    this.show(
      el('h2', {}, 'Qual prato vamos fazer?'),
      el('div.pratos', {}, ...stage.dishes.map((id) => {
        const d = DISHES[id];
        return el('button.prato', { onclick: () => onPick(id) }, el('img', { src: ART[`prato_${id}`], alt: '', draggable: false }),
          el('span', {}, el('b', {}, d.name), best[id] ? el('small', {}, `Sua nota: ${best[id]}`) : d.popular ? el('small', {}, 'Queridinho do povo') : null));
      })),
    );
  }

  build(id, options, { onToggle, onConfirm }) {
    const d = DISHES[id];
    this.title.textContent = d.name;
    this.chips = Object.fromEntries(d.needs.map((i) => [i, el('li', {}, INGREDIENTS[i][0])]));
    this.buttons = Object.fromEntries(options.map((i) => [i, el('button.ingrediente', { ariaPressed: 'false', onclick: () => onToggle(i) },
      el('img', { src: ART[`i_${i}`], alt: '', draggable: false }), el('b', {}, INGREDIENTS[i][0]), icon('certo'))]));
    this.confirm = el('button.grande.confirmar', { disabled: true, onclick: onConfirm }, icon('certo'), 'Confirmar prato');
    this.show(
      el('div.receita', {}, el('b', {}, `Receita ${d.of}:`), el('ul', {}, ...Object.values(this.chips))),
      el('div.ingredientes', {}, ...Object.values(this.buttons)),
      this.confirm,
    );
    // Daqui até o resultado o painel não encolhe, e a câmera fica parada.
    this.panel.style.minHeight = '';
    this.panel.style.minHeight = `${this.panel.offsetHeight}px`;
  }

  mark(chosen) {
    for (const [i, b] of Object.entries(this.buttons)) b.ariaPressed = String(chosen.includes(i));
    for (const [i, c] of Object.entries(this.chips)) c.classList.toggle('posto', chosen.includes(i));
    this.confirm.disabled = !chosen.length;
    this.confirm.classList.toggle('chamando', Object.keys(this.chips).every((i) => chosen.includes(i)));
  }

  cooking(id) { this.show(el('h2', {}, `Preparando ${DISHES[id].of.replace(/^d/, '')}...`), el('div.pontinhos', { ariaHidden: 'true' }, el('i'), el('i'), el('i'))); }

  judging(judges) {
    this.notes = judges.map(() => el('strong.nota', {}, '?'));
    this.medal = el('div.medalha', {}, el('small', {}, 'Nota final'), el('b', {}, '...'));
    this.foot = el('div.veredito', {}, el('p', {}, 'As cabritinhas estão provando...'));
    this.show(
      el('div.juri', {}, ...judges.map((g, k) => el('div', {}, el('img', { src: ART[`chef_${g.id}`], alt: '' }), this.notes[k], el('small', {}, g.name)))),
      el('div.final', {}, this.medal, this.foot),
    );
  }

  note(k, value) { this.notes[k].textContent = value; this.notes[k].classList.add('deu'); }

  verdict({ score, missing, wrong, bonus, passed }, buttons) {
    const name = (i) => INGREDIENTS[i][0].toLowerCase();
    this.medal.classList.add(passed ? 'ouro' : 'quase');
    this.medal.lastChild.textContent = score;
    const lines = [
      missing.length ? `Faltou: ${list(missing.map(name))}.` : null, wrong.length ? `Sobrou: ${list(wrong.map(name))}.` : null,
      bonus ? 'Queridinho do povo: mais 1 ponto!' : null,
    ].filter(Boolean);
    this.foot.replaceChildren(
      el('p', {}, el('b', {}, passed ? 'Você passou de fase!' : 'Quase lá! Precisa de 9 ou 10.')),
      ...lines.map((t) => el('p', {}, t)),
    );
    this.panel.append(el('div.botoes.lado', {}, ...buttons.map(([text, action, quiet]) => el(`button.grande${quiet ? '.claro' : ''}`, { onclick: () => { this.game.audio.click(); action(); } }, text))));
    this.measure();
  }

  measure() { this.game.setInsets({ top: this.top.offsetHeight * 0.75, bottom: this.panel.offsetHeight }); }

  destroy() { removeEventListener('resize', this.onResize); this.node.remove(); }
}
