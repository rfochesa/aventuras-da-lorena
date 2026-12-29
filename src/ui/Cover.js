import art from '../assets/capa.jpg';
import { el } from './dom.js';
import { GAME_NAME } from '../data/config.js';
import { sign } from './sign.js';

// Capa com a arte do jogo. O botão JOGAR também libera o som no celular.
export function showCover(game, onPlay) {
  const cover = el('div', { id: 'capa' },
    sign('div'),
    el('img', { src: art, alt: `${GAME_NAME}: Lorena fazendo joinha, cercada por quatro cabritinhas` }),
    el('div.pe', {}, el('button.jogar', {
      onclick: () => { game.audio.start(); game.audio.bleat(1.1); cover.classList.add('sai'); setTimeout(() => cover.remove(), 500); onPlay(); },
    }, 'JOGAR')));
  document.body.append(cover);
}
