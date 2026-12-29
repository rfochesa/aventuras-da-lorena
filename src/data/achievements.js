import { COLLECTION, HOME_GOATS } from './goats.js';
import { DISHES } from './recipes.js';
import { OUTFITS, wonAll } from './outfits.js';

// Cada conquista olha o progresso salvo e diz se já foi alcançada. "got" conta o caminho.
export const ACHIEVEMENTS = [
  { id: 'primeiras-amigas', name: 'Primeiras amigas', how: 'Faça carinho nas quatro cabritinhas', art: 'pipoca', got: (d) => HOME_GOATS.filter((g) => d.friends.includes(g.id)).length, of: HOME_GOATS.length },
  { id: 'vaqueira', name: 'Boa de cercado', how: 'Vença as três fases da Captura', art: 'fofoca', got: (d) => Math.min(3, d.capturePhase), of: 3 },
  { id: 'colecao-completa', name: 'Coleção completa', how: 'Ganhe todas as cabritinhas da Captura', art: 'pororoca', got: (d) => d.collection.length, of: COLLECTION.length },
  { id: 'nota-dez', name: 'Nota dez', how: 'Tire 10 em um prato', art: 'prato_lasanha', got: (d) => (Object.values(d.dishes).some((n) => n >= 10) ? 1 : 0), of: 1 },
  { id: 'master-chef', name: 'Master Chef', how: 'Vença a final com a sopa de agnoline', art: 'prato_agnoline', got: (d) => Math.min(5, d.chefStage), of: 5 },
  { id: 'livro-de-receitas', name: 'Livro de receitas', how: 'Tire 9 ou 10 em todos os pratos', art: 'prato_galeto', got: (d) => Object.keys(DISHES).filter((k) => d.dishes[k] >= 9).length, of: Object.keys(DISHES).length },
  { id: 'meio-caminho', name: 'Sabe muito', how: 'Acerte 5 perguntas seguidas no Quiz', art: 'q_apresenta', got: (d) => Math.min(5, d.records.quiz || 0), of: 5 },
  { id: 'rainha-do-quiz', name: 'Rainha do Quiz', how: 'Acerte as 10 perguntas seguidas', art: 'q_dourada', got: (d) => (d.quizWins ? 10 : Math.min(9, d.records.quiz || 0)), of: 10 },
  { id: 'guarda-roupa', name: 'Guarda-roupa cheio', how: 'Tenha todas as roupas', art: 'r_festa', got: (d) => OUTFITS.filter((o) => d.outfits.includes(o.id)).length, of: OUTFITS.length },
  { id: 'rainha-da-fazenda', name: 'Rainha da Fazenda', how: 'Vença as três atrações', art: 'r_rainha', got: (d) => (wonAll(d) ? 3 : (d.capturePhase >= 3) + (d.chefStage >= 5) + (d.quizWins > 0)), of: 3 },
];
