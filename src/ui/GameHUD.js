import { el, icon } from './dom.js';

// Barra de cima: moedas (abre o progresso) e som. Só dois botões, sempre no mesmo lugar.
export class GameHUD {
  constructor(game, { onProgress }) {
    const count = el('span', {}, String(game.state.data.coins));
    this.coins = el('button.chapa', { onclick: () => { game.audio.click(); onProgress(); } }, icon('moeda'), count);
    this.sound = el('button.chapa.redonda', { onclick: () => { game.audio.toggle(); game.audio.click(); this.draw(game); } });
    this.node = el('div.barra', {}, this.coins, this.sound);
    this.draw(game);
    let last = game.state.data.coins;
    game.state.onChange(({ coins }) => {
      count.textContent = coins;
      this.coins.ariaLabel = `${coins} moedas. Ver progresso`;
      if (coins > last) { game.audio.coin(); this.coins.classList.remove('ganhou'); void this.coins.offsetWidth; this.coins.classList.add('ganhou'); }
      last = coins;
    });
    this.coins.ariaLabel = `${last} moedas. Ver progresso`;
  }

  draw(game) {
    const on = game.state.data.sound;
    this.sound.replaceChildren(icon(on ? 'som' : 'mudo'));
    this.sound.ariaLabel = on ? 'Desligar o som' : 'Ligar o som';
  }
}
