// Ingredientes: nome na tela, artigo, e o que as juradas dizem se ele for parar no prato errado.
export const INGREDIENTS = {
  alface: ['Alface', 'a'], tomate: ['Tomate', 'o'], cebolinha: ['Cebola', 'a'], azeite: ['Azeite', 'o'], sal: ['Sal', 'o'],
  massa: ['Espaguete', 'o'], molho: ['Molho', 'o'], queijo: ['Queijo', 'o'], manjericao: ['Manjericão', 'o'], fuba: ['Fubá', 'o'],
  bife: ['Bife', 'o'], batata: ['Batata', 'a'], frango: ['Frango', 'o'], alho: ['Alho', 'o'],
  ovos: ['Ovos', 'os'], leite: ['Leite', 'o'], farinha: ['Farinha', 'a'], carne: ['Carne moída', 'a'],
  folhas: ['Massa', 'a'], feijao: ['Feijão', 'o'], linguica: ['Linguiça', 'a'], couve: ['Couve', 'a'], laranja: ['Laranja', 'a'], brocolis: ['Brócolis', 'o'],
  condensado: ['Leite condensado', 'o'], acucar: ['Açúcar', 'o'], manteiga: ['Manteiga', 'a'], amendoim: ['Amendoim', 'o'], baunilha: ['Baunilha', 'a'],
  agnoline: ['Agnoline', 'o'], caldo: ['Caldo', 'o'], cenoura: ['Cenoura', 'a'], salsinha: ['Salsinha', 'a'],
  bota: ['Bota velha', 'a', 'MÉÉÉ! Tem uma bota no meu prato!'],
  meia: ['Meia', 'a', 'Essa meia pelo menos está limpa?'],
  sabao: ['Sabonete', 'o', 'Méé... estou soltando bolhas!'],
  banana: ['Banana', 'a', 'Banana? Aqui? Que ideia!'],
  capim: ['Capim', 'o', 'Adoro capim, mas não aqui!'],
};

// "popular": queridinho do povo, ganha 1 ponto a mais.
export const DISHES = {
  salada: { name: 'Salada', of: 'da salada', needs: ['alface', 'tomate', 'cebolinha', 'azeite'], extras: ['bota', 'leite'], yum: 'Fresquinha! Parece a horta!' },
  massa: { name: 'Massa', of: 'da massa', popular: true, needs: ['massa', 'molho', 'queijo', 'manjericao'], extras: ['banana', 'sabao'], yum: 'Enrolei no garfo e no focinho!' },
  polenta: { name: 'Polenta', of: 'da polenta', needs: ['fuba', 'molho', 'queijo'], extras: ['meia', 'laranja', 'capim'], yum: 'Polenta cremosa, que saudade!' },
  bife: { name: 'Bife com fritas', of: 'do bife com fritas', popular: true, needs: ['bife', 'batata', 'sal'], extras: ['sabao', 'acucar', 'banana'], yum: 'Batatinha crocante! Quero mais!' },
  galeto: { name: 'Galeto', of: 'do galeto', popular: true, needs: ['frango', 'batata', 'alho'], extras: ['bota', 'condensado', 'capim'], yum: 'Douradinho! Igual ao de domingo!' },
  panqueca: { name: 'Panqueca', of: 'da panqueca', popular: true, needs: ['ovos', 'leite', 'farinha', 'carne'], extras: ['meia', 'laranja'], yum: 'Recheio perfeito! Nota máxima!' },
  lasanha: { name: 'Lasanha', of: 'da lasanha', popular: true, needs: ['folhas', 'carne', 'molho', 'queijo'], extras: ['bota', 'banana'], yum: 'A melhor lasanha do sítio!' },
  feijoada: { name: 'Feijoada', of: 'da feijoada', popular: true, needs: ['feijao', 'linguica', 'couve', 'laranja'], extras: ['meia', 'leite'], yum: 'Hoje é sábado? Que feijoada!' },
  brocolis: { name: 'Brócolis', of: 'dos brócolis', needs: ['brocolis', 'alho', 'azeite'], extras: ['sabao', 'capim', 'condensado'], yum: 'Parecem arvorezinhas! Adorei!' },
  pudim: { name: 'Pudim', of: 'do pudim', popular: true, needs: ['ovos', 'leite', 'condensado'], extras: ['alho', 'bota', 'cebolinha'], yum: 'Ele balança! Eu balanço junto!' },
  esfregola: { name: 'Esfregola', of: 'da esfregola', needs: ['farinha', 'manteiga', 'acucar', 'ovos'], extras: ['meia', 'cebolinha'], yum: 'Que farofinha doce e crocante!' },
  amendoim: { name: 'Doce de amendoim', of: 'do doce de amendoim', needs: ['amendoim', 'condensado', 'manteiga'], extras: ['molho', 'sabao', 'capim'], yum: 'Derrete na boca! Quero outro!' },
  agnoline: { name: 'Sopa de agnoline', of: 'da sopa de agnoline', needs: ['agnoline', 'caldo', 'cenoura', 'salsinha'], extras: ['banana', 'bota'], yum: 'Tem gosto de casa de vó!' },
};

// As cinco fases. Para mudar a ordem ou os pratos, basta mexer aqui.
export const STAGES = [
  { title: 'Entrada', dishes: ['salada', 'massa', 'polenta'], coins: 10 },
  { title: 'Prato principal', dishes: ['bife', 'galeto', 'panqueca'], coins: 15 },
  { title: 'Prato de festa', dishes: ['lasanha', 'feijoada', 'brocolis'], coins: 20 },
  { title: 'Sobremesa', dishes: ['pudim', 'esfregola', 'amendoim'], coins: 25 },
  { title: 'Grande final', dishes: ['agnoline'], coins: 50 },
];

export const PASS = 9; // nota mínima para passar de fase

export function grade(dish, chosen) {
  const missing = dish.needs.filter((i) => !chosen.includes(i)), wrong = chosen.filter((i) => !dish.needs.includes(i));
  const base = 10 - missing.length - wrong.length, bonus = dish.popular && base < 10 ? 1 : 0;
  return { missing, wrong, bonus, score: Math.max(0, base + bonus) };
}
