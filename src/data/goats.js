// Tudo que diferencia uma cabritinha está aqui.
// "mood" são os pesos de cada comportamento: quanto maior, mais ela faz aquilo.
// As quatro primeiras moram na fazenda. As outras são a coleção,
// ganhas nesta ordem a cada vitória na Captura.
export const GOATS = [
  {
    id: 'pipoca', name: 'Pipoca', trait: 'Não para de pular',
    pitch: 1.2, size: 0.92,
    mood: { wander: 2, graze: 1, pronk: 5, perch: 4, chase: 3, nap: 0, look: 1 },
    lines: ['MÉÉÉ! Olha meu pulo!', 'Méé! De novo, de novo!', 'Pula comigo!'],
  },
  {
    id: 'pacoca', name: 'Paçoca', trait: 'Está sempre com fome',
    pitch: 0.95, size: 1.06,
    mood: { wander: 2, graze: 6, pronk: 1, perch: 1, chase: 1, nap: 1, look: 1 },
    lines: ['MÉÉÉ! Tem lanche?', 'Hmmm, capim fresquinho!', 'Méé! Só mais um matinho.'],
  },
  {
    id: 'soneca', name: 'Soneca', trait: 'Adora um cochilo',
    pitch: 0.82, size: 1.0,
    mood: { wander: 2, graze: 2, pronk: 1, perch: 1, chase: 0, nap: 5, look: 1 },
    lines: ['Méééé... só mais cinco minutinhos.', 'Ai, que carinho gostoso!', 'Méé... já acordei, já acordei.'],
  },
  {
    id: 'fofoca', name: 'Fofoca', trait: 'A mais travessa da turma',
    pitch: 1.05, size: 0.97,
    mood: { wander: 2, graze: 1, pronk: 2, perch: 4, chase: 6, nap: 0, look: 2 },
    lines: ['MÉÉÉ! Você não me pega!', 'Não conta pra ninguém!', 'Méé! Tenho uma novidade!'],
  },
  {
    id: 'pitoca', name: 'Pitoca', trait: 'Curiosa, de bolinhas',
    pitch: 1.35, size: 0.78,
    mood: { wander: 4, graze: 1, pronk: 4, perch: 3, chase: 3, nap: 0, look: 3 },
    lines: ['Mé! O que é isso?', 'MÉÉÉ! Eu também quero!', 'Sou pequena, mas pulo alto!'],
  },
  {
    id: 'tapioca', name: 'Tapioca', trait: 'Manchada e risonha',
    pitch: 1.12, size: 0.94,
    mood: { wander: 3, graze: 2, pronk: 3, perch: 1, chase: 2, nap: 0, look: 3 },
    lines: ['MÉ-HÉ-HÉ-HÉ!', 'Ai, que cócegas!', 'Méé! Conta outra!'],
  },
  {
    id: 'minhoca', name: 'Minhoca', trait: 'Listrada e apressada',
    pitch: 0.9, size: 0.98,
    mood: { wander: 5, graze: 2, pronk: 2, perch: 1, chase: 3, nap: 0, look: 1 },
    lines: ['MÉÉÉ! Já vou, já vou!', 'Passei na frente!', 'Méé! Que fila é essa?'],
  },
  {
    id: 'maroca', name: 'Maroca', trait: 'Chega sempre atrasada',
    pitch: 0.88, size: 1.02,
    mood: { wander: 3, graze: 4, pronk: 1, perch: 1, chase: 1, nap: 0, look: 2 },
    lines: ['Méé... cheguei! Começou?', 'Ué, já é hora?', 'MÉÉÉ! Me espera!'],
  },
  {
    id: 'potoca', name: 'Potoca', trait: 'Acha que é uma vaca',
    pitch: 0.75, size: 1.02,
    mood: { wander: 3, graze: 5, pronk: 1, perch: 1, chase: 1, nap: 0, look: 2 },
    lines: ['Muuu... quer dizer, méé!', 'MÉÉÉ! Verdade verdadeira!', 'Eu? Contar potoca?'],
  },
  {
    id: 'carioca', name: 'Carioca', trait: 'Tem ondas do calçadão',
    pitch: 1.08, size: 0.96,
    mood: { wander: 3, graze: 1, pronk: 5, perch: 2, chase: 2, nap: 0, look: 2 },
    lines: ['Méérmão, que dia lindo!', 'Cadê a praia? MÉÉÉ!', 'Vem sambar comigo!'],
  },
  {
    id: 'dondoca', name: 'Dondoca', trait: 'Só veste oncinha',
    pitch: 1.25, size: 0.98,
    mood: { wander: 3, graze: 1, pronk: 1, perch: 3, chase: 1, nap: 0, look: 5 },
    lines: ['Méé... que luxo, querida!', 'Cuidado com o meu laço!', 'Eu nasci para brilhar!'],
  },
  {
    id: 'pororoca', name: 'Pororoca', trait: 'Lilás e barulhenta',
    pitch: 0.7, size: 1,
    mood: { wander: 4, graze: 1, pronk: 4, perch: 1, chase: 3, nap: 0, look: 1 },
    lines: ['MÉÉÉÉÉÉÉ!', 'Falei alto demais?', 'Méé! Cheguei fazendo onda!'],
  },
];

export const HOME_GOATS = GOATS.slice(0, 4);
export const COLLECTION = GOATS.slice(4);
export const goatById = (id) => GOATS.find((g) => g.id === id);
