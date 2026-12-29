import { el, icon } from './dom.js';
import { confetti } from './confetti.js';
import { ART } from '../engine/art.js';

// Tela da Captura: voltar em cima, dois botões grandes embaixo e a contagem com carinhas.
export class CaptureHUD {
  constructor(game, { total, phase, onWhistle, onPen, onLeave }) {
    this.game = game;
    this.total = total;
    this.sound = el('button.chapa.redonda', { onclick: () => { game.audio.toggle(); this.drawSound(); } });
    this.count = el('p.contagem');
    this.faces = el('div.carinhas', { ariaHidden: 'true' });
    this.top = el('header.topo.jogo', {},
      el('button.chapa.voltar', { onclick: () => { game.audio.click(); onLeave(); } }, icon('voltar'), el('span', {}, 'Fazenda')),
      el('div.placar', {}, el('small', {}, `Fase ${phase + 1}`), this.count, this.faces),
      this.sound);
    this.hint = el('p.dica', { ariaLive: 'polite' });
    this.whistle = el('button.acao.apito', { onclick: onWhistle }, icon('apito'), el('span', {}, 'Apito'));
    this.pen = el('button.acao.cercado', { onclick: onPen }, icon('cercado'), el('span', {}, 'Cercado'));
    this.bottom = el('div.rodape', {}, this.hint, el('div.acoes', {}, this.whistle, this.pen));
    this.node = el('div.tela', {}, this.top, this.bottom);
    document.getElementById('ui').append(this.node);
    this.onResize = () => this.measure();
    addEventListener('resize', this.onResize);
    this.drawSound();
  }

  drawSound() {
    const on = this.game.state.data.sound;
    this.sound.replaceChildren(icon(on ? 'som' : 'mudo'));
    this.sound.ariaLabel = on ? 'Desligar o som' : 'Ligar o som';
  }

  draw({ inPen, following, hint, busy }) {
    this.count.textContent = `${inPen.length} de ${this.total}`;
    this.faces.replaceChildren(...Array.from({ length: this.total }, (_, i) => el(`i${inPen[i] ? '.tem' : ''}`, {}, inPen[i] ? el('img', { src: ART[inPen[i]], alt: '' }) : null)));
    this.hint.textContent = hint;
    this.pen.classList.toggle('chamando', following > 0 && !busy);
    this.whistle.disabled = this.pen.disabled = busy;
  }

  confetti() { confetti(this.node); }

  measure() { this.game.setInsets({ top: this.top.offsetHeight * 0.75, bottom: this.bottom.offsetHeight - 6 }); }

  destroy() { removeEventListener('resize', this.onResize); this.node.remove(); }
}
