import { el, icon } from './dom.js';
import { ART } from '../engine/art.js';
import { ROUND } from '../data/questions.js';

export const HELPS = { dica: ['Dica', 'q_dourada'], pulo: ['Pulo', 'pipoca'], cartas: ['Cartas', 'q_carta'] };

// Painel do Quiz: a pergunta, três respostas grandes, as ajudas e um botão para confirmar.
export class QuizHUD {
  constructor(game, { onLeave }) {
    this.game = game;
    this.sound = el('button.chapa.redonda', { onclick: () => { game.audio.toggle(); this.drawSound(); } });
    this.top = el('header.topo.jogo', {},
      el('button.chapa.voltar', { onclick: () => { game.audio.click(); onLeave(); } }, icon('voltar'), el('span', {}, 'Fazenda')),
      el('div.placar', {}, el('small', {}, 'Pergunta'), this.title = el('p.contagem.menor')),
      this.sound);
    this.panel = el('section.cozinha.quiz');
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

  lights(at) { return el('div.luzes', { ariaHidden: 'true' }, ...Array.from({ length: ROUND }, (_, i) => el(`i${i < at ? '.acesa' : i === at ? '.agora' : ''}`))); }

  ask(at, q, helps, { onPick, onConfirm, onHelp }) {
    this.title.textContent = `${at + 1} de ${ROUND}`;
    this.answers = q.options.map((text, i) => el('button.resposta', { ariaPressed: 'false', onclick: () => onPick(i) }, el('b', {}, 'ABC'[i]), el('span', {}, text), icon('certo')));
    this.helpers = Object.fromEntries(Object.entries(HELPS).map(([id, [name, art]]) => [id, el('button.ajuda', { onclick: () => onHelp(id) }, el('img', { src: ART[art], alt: '', draggable: false }), el('span', {}, name), el('i'))]));
    this.confirm = el('button.grande.confirmar', { disabled: true, onclick: onConfirm }, 'Confirmar resposta');
    this.panel.style.minHeight = '';
    this.panel.replaceChildren(this.lights(at), this.box = el('div.pergunta', { role: 'heading', ariaLevel: '2' }, q.q), el('div.respostas', {}, ...this.answers), this.row = el('div.ajudas', {}, ...Object.values(this.helpers)), this.confirm);
    this.helps(helps);
    this.measure();
  }

  helps(n, used = []) {
    for (const [id, b] of Object.entries(this.helpers)) { b.lastChild.textContent = n[id]; b.disabled = !n[id] || used.includes(id); }
  }

  mark(k) {
    this.answers.forEach((b, i) => { b.ariaPressed = String(i === k); });
    this.confirm.disabled = k == null; this.confirm.classList.toggle('chamando', k != null);
  }

  lock(on = true) { [...this.answers, ...Object.values(this.helpers), this.confirm].forEach((b) => { b.disabled = on; }); }
  remove(i) { this.answers[i].disabled = true; this.answers[i].classList.add('fora'); }
  // A dica fica escrita até ela responder; não some com o balão.
  hint(text) { this.box.after(el('p.dita', {}, el('b', {}, 'Dica: '), text)); this.measure(); }

  reveal(right, chosen) {
    this.answers[right].classList.add('certa');
    if (chosen !== right) this.answers[chosen].classList.add('outra');
  }

  // Troca as ajudas pelo recado do resultado, com um único botão.
  result(title, text, button, action) {
    this.confirm.remove();
    this.row.replaceWith(el('p.fala', {}, el('b', {}, title), text), el('button.grande.confirmar.chamando', { onclick: () => { this.game.audio.click(); action(); } }, button));
    this.panel.querySelector('.dita')?.remove();
    this.measure();
  }

  measure() { this.game.setInsets({ top: this.top.offsetHeight * 0.75, bottom: this.panel.offsetHeight }); }
  destroy() { removeEventListener('resize', this.onResize); this.node.remove(); }
}
