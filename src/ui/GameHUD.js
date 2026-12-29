import { el, icon } from './dom.js';
import { ART } from '../engine/art.js';
import { outfitById, outfitPhoto } from '../data/outfits.js';

// Barra de cima: botões de roupa juntados, som e a entrada grande para as Roupas.
export class GameHUD {
  constructor(game, { onProgress }) {
    const count = el('span', {}, String(game.state.data.coins));
    this.coins = el('button.chapa', { onclick: () => { game.audio.click(); onProgress(); } }, icon('botao'), count);
    this.sound = el('button.chapa.redonda', { onclick: () => { game.audio.toggle(); game.audio.click(); this.draw(game); } });
    this.photo = el('img', { alt: '', draggable: false });
    this.clothes = el('button.chapa.armario', { onclick: () => { game.audio.click(); onProgress(); } }, this.photo, el('span', {}, 'Roupas'));
    this.node = el('div.barra', {}, this.coins, this.sound, this.clothes);
    this.photo.src = ART[outfitPhoto(outfitById(game.state.data.outfit))];
    this.draw(game);
    let last = game.state.data.coins;
    game.state.onChange(({ coins, outfit }) => {
      this.photo.src = ART[outfitPhoto(outfitById(outfit))];
      count.textContent = coins;
      this.coins.ariaLabel = `${coins} botões de roupa. Ver as roupas`;
      if (coins > last) { game.audio.coin(); this.coins.classList.remove('ganhou'); void this.coins.offsetWidth; this.coins.classList.add('ganhou'); }
      last = coins;
    });
    this.coins.ariaLabel = `${last} botões de roupa. Ver as roupas`;
  }

  draw(game) {
    const on = game.state.data.sound;
    this.sound.replaceChildren(icon(on ? 'som' : 'mudo'));
    this.sound.ariaLabel = on ? 'Desligar o som' : 'Ligar o som';
  }
}
