import { COLLECTION, HOME_GOATS } from '../../data/goats.js';

// As fases da Captura. "quirk" é a travessura de cada cabritinha:
//   esconde  fica atrás do feno            dorme  precisa de dois toques para acordar
//   foge     corre uma vez antes de vir    pula   vai pulando em vez de andar
//   escapa   entra e sai do cercado antes de o portão fechar
// "gift" é quantas cabritinhas novas entram na coleção na primeira vitória; repetir dá mais uma.
export const PHASES = [
  { quirks: ['pula', null, 'dorme'], coins: 10, gift: 1 },
  { quirks: ['pula', 'esconde', 'dorme', 'foge', 'escapa'], coins: 15, gift: 3 },
  { quirks: ['pula', 'esconde', 'dorme', 'foge', 'escapa', null, 'foge', 'esconde'], coins: 25, gift: 1 },
];

// As quatro da casa e, nas vagas que sobram, as mais novas da coleção.
export function castOf(phase, collection) {
  const { quirks } = PHASES[phase], extra = quirks.length - HOME_GOATS.length;
  const guests = [...collection.slice(-Math.max(extra, 1)), ...COLLECTION.map((g) => g.id).filter((id) => !collection.slice(-Math.max(extra, 1)).includes(id))];
  const ids = [...HOME_GOATS.map((g) => g.id), ...guests];
  return quirks.map((quirk, i) => [ids[i], quirk]);
}
