import { el } from './dom.js';
import { ART } from '../engine/art.js';
import { GAME_NAME } from '../data/config.js';

// Placa de madeira com o nome do jogo, da arte original.
export const sign = (tag = 'h1') => el(`${tag}.placa`, {}, el('img', { src: ART.placa, alt: GAME_NAME, draggable: false }));
