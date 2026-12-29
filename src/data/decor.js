// Enfeites da fazenda, comprados com botões de roupa. Cada um tem um lugar fixo atrás do pasto ou na beirada da frente, para não tapar as cabritinhas.
// x, z: lugar no chão (x2: em telas largas, onde eles se espalham). wide: largura no cenário. say: o que a Lorena fala ao tocar.
export const DECOR = [
  { id: 'flores', name: 'Canteiro de flores', price: 10, x: -1.0, x2: -1.0, z: -3.8, wide: 2.0, bend: 'topo', say: ['Que perfume!', 'O girassol é o meu preferido!'] },
  { id: 'varal', name: 'Varal colorido', price: 15, x: -3.35, x2: -6.2, z: -6.9, wide: 3.0, bend: 'roupas', say: ['Quem pendurou meu vestido?', 'Cabra, não come a roupa!'] },
  { id: 'banco', name: 'Banco de jardim', price: 20, x: 1.05, x2: 1.05, z: -3.8, wide: 2.0, bend: 'nada', say: ['Um descansinho cai bem!', 'Senta aqui, minha gente!'] },
  { id: 'horta', name: 'Horta de melancias', price: 25, x: 1.72, x2: 4.3, z: 3.95, wide: 1.95, bend: 'topo', say: ['Melancia fresquinha!', 'Essa aí já está no ponto!'] },
  { id: 'balanco', name: 'Balanço na árvore', price: 30, x: 3.8, x2: 6.4, z: -7.0, wide: 3.5, bend: 'topo', say: ['Quem quer balançar?', 'Mais alto, mais alto!'] },
  { id: 'parreira', name: 'Parreira de uvas', price: 35, x: -0.75, x2: -1.5, z: -7.0, wide: 2.8, bend: 'topo', say: ['Vai dar um belo vinho!', 'Uva madurinha!'] },
  { id: 'fonte', name: 'Fonte', price: 45, x: 1.6, x2: 3.0, z: -6.7, wide: 2.3, bend: 'nada', water: true, say: ['Que barulhinho bom!', 'Faz um pedido!'] },
  { id: 'lago', name: 'Laguinho com patinhos', price: 60, x: -1.72, x2: -4.3, z: 3.95, wide: 2.1, bend: 'nada', water: true, say: ['Quá, quá, quá!', 'Olha os patinhos!'] },
];
export const decorById = (id) => DECOR.find((d) => d.id === id);
