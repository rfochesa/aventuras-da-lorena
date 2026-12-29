// Roupas da Lorena. Cada uma tem quatro desenhos em assets/arte: r_<id> (frente), r_<id>_lado, r_<id>_costas e r_<id>_busto (cozinha).
// "bones" são as juntas, em pixels do desenho; "legs" fica de fora em quem usa vestido até o chão.
export const wonAll = (d) => d.capturePhase >= 3 && d.chefStage >= 5 && d.quizWins > 0;
const walk = (w, legs, hip) => ({ hip, ankle: hip + 34, legs: legs.map((x) => [x * w, w * 0.17]) });
export const OUTFITS = [
  { id: 'fazenda', name: 'Fazenda', price: 0 },
  { id: 'festa', name: 'Festa italiana', price: 20, neck: [0.55, 0.32], legs: { frente: [0.27, 0.69], lado: [0.5, 0.62], costas: [0.38, 0.62], hip: 0.87 } },
  { id: 'chef', name: 'Chef', price: 35, neck: [0.47, 0.34], legs: { frente: [0.33, 0.7], lado: [0.42, 0.62], costas: [0.36, 0.64], hip: 0.86 } },
  { id: 'pijama', name: 'Pijama', price: 50, neck: [0.4, 0.33], legs: { frente: [0.25, 0.68], lado: [0.35, 0.6], costas: [0.36, 0.64], hip: 0.82 } },
  { id: 'inverno', name: 'Inverno', price: 70, neck: [0.45, 0.32], legs: { frente: [0.24, 0.64], lado: [0.45, 0.62], costas: [0.38, 0.62], hip: 0.86 } },
  { id: 'rainha', name: 'Rainha', neck: [0.42, 0.34], need: wonAll, how: 'Vença as três atrações' },
];
export const outfitById = (id) => OUTFITS.find((o) => o.id === id) || OUTFITS[0];
export const outfitPhoto = (o) => (o.price === 0 ? 'lorena_joia' : `r_${o.id}`);

// Mesma altura de tela para todas, qualquer que seja o tamanho do desenho.
const TALL = 2.72;
export function outfitViews(o, sizeOf) {
  const view = (art, name, side) => {
    const [w, h] = sizeOf(art), neck = name === 'frente' ? [o.neck[0] * w, o.neck[1] * h] : [w * (name === 'lado' ? 0.45 : 0.5), h * 0.32];
    return { art, side, px: h / TALL, bones: { foot: [w / 2, h - 5], neck, head: { below: neck[1] - h * 0.015 }, dome: [neck[0], h * 0.17, h * 0.15], ...(o.legs ? walk(w, o.legs[name], o.legs.hip * h) : {}) } };
  };
  const frente = view(`r_${o.id}`, 'frente', 1);
  return { frente, joia: frente, lado: view(`r_${o.id}_lado`, 'lado', 1), costas: view(`r_${o.id}_costas`, 'costas', 0) };
}
// No Quiz, a Lorena aparece atrás do púlpito. A roupa da fazenda tem o corpo separado e cinco rostos; o brinco é a referência do encaixe.
export const QUIZ_FARM = {
  body: 'lorena_tronco', px: 218, foot: [143, 325], neck: [143, 174], ear: [97, 140], zoom: 0.93,
  heads: { sorri: ['rosto_sorri', 96, 184], ri: ['rosto_ri', 95, 181], oh: ['rosto_oh', 90, 179], pisca: ['rosto_pisca', 93, 181], uau: ['rosto_uau', 87, 186] },
};
export function outfitChef(o, sizeOf) {
  const art = `r_${o.id}_busto`, [w, h] = sizeOf(art);
  return { art, px: 172, bones: { foot: [w * 0.5, h], neck: [w * 0.5, h * 0.72], head: { below: h * 0.66 }, dome: [w * 0.56, h * 0.42, h * 0.3] } };
}
