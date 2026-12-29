// Onde ficam as juntas de cada ilustração, em pixels. "side" é o lado para onde
// o desenho olha: 1 direita, -1 esquerda. Trocou a arte? Só ajustar aqui.
// Ordem das pernas: dianteira perto, dianteira longe, traseira perto, traseira longe.
export const PUPPETS = {
  pipoca: {
    art: 'pipoca', blink: 'pipoca_pisca', side: 1,
    bones: { foot: [98, 266], hip: 200, ankle: 244, legs: [[121, 20], [156, 17], [40, 22], [85, 16]], neck: [132, 146], dome: [140, 80, 78],
      head: { below: 142, x0: 80, x1: 172 }, ears: [{ from: [76, 98], to: [6, 120], r: 38 }], tail: { from: [54, 190], to: [34, 150], r: 24 } },
  },
  pacoca: {
    art: 'pacoca', blink: 'pacoca_pisca', side: -1, rest: 'senta',
    bones: { foot: [100, 258], hip: 205, ankle: 238, legs: [[60, 26], [60, 0.1], [133, 26], [133, 0.1]], neck: [98, 138], dome: [100, 78, 74],
      head: { below: 134, x0: 62, x1: 122, not: [0, 100, 66, 160] }, ears: [{ from: [70, 52], to: [28, 34], r: 26 }, { from: [154, 94], to: [206, 130], r: 32 }],
      tail: { from: [146, 194], to: [166, 166], r: 24 }, paw: { at: [66, 146], x1: 76, y0: 98, y1: 160 } },
  },
  soneca: {
    art: 'soneca', blink: 'soneca_pisca', side: 1, rest: 'deita',
    bones: { foot: [116, 254], hip: 196, ankle: 232, legs: [[128, 22], [177, 22], [53, 22], [94, 15]], neck: [128, 142], dome: [132, 76, 76],
      head: { below: 138, x0: 72, x1: 170 }, ears: [{ from: [68, 96], to: [8, 130], r: 36 }], tail: { from: [62, 190], to: [46, 162], r: 22 } },
  },
  fofoca: {
    art: 'fofoca', side: -1,
    bones: { foot: [120, 250], hip: 194, ankle: 230, legs: [[86, 21], [55, 13], [168, 22], [122, 16]], neck: [94, 138], dome: [96, 74, 76],
      head: { below: 134, x0: 62, x1: 122, not: [0, 112, 60, 172] }, ears: [{ from: [54, 58], to: [16, 50], r: 24 }, { from: [154, 88], to: [220, 116], r: 36 }],
      tail: { from: [156, 180], to: [176, 150], r: 24 }, paw: { at: [60, 146], x1: 72, y0: 112, y1: 176 } },
  },
  // Poses de descanso
  deita: { art: 'soneca_deita', blink: 'soneca_deita_pisca', side: 1, bones: { foot: [98, 236], neck: [112, 140], dome: [105, 74, 74], head: { below: 136, x0: 60, x1: 145 }, ears: [{ from: [52, 100], to: [10, 134], r: 34 }], tail: { from: [44, 188], to: [28, 170], r: 20 } } },
  senta: { art: 'pacoca_senta', blink: 'pacoca_senta_pisca', side: -1, bones: { foot: [82, 230], neck: [66, 138], dome: [68, 70, 72], head: { below: 134, x0: 34, x1: 92 }, ears: [{ from: [122, 90], to: [172, 130], r: 32 }], tail: { from: [142, 176], to: [158, 152], r: 22 } } },
};

// Mesmas juntas, outra pelagem.
for (const [novo, base] of [['pitoca', 'pipoca'], ['tapioca', 'fofoca'], ['minhoca', 'pacoca'], ['maroca', 'soneca'], ['potoca', 'pipoca'], ['carioca', 'fofoca'], ['dondoca', 'pipoca'], ['pororoca', 'fofoca']]) {
  PUPPETS[novo] = { ...PUPPETS[base], art: novo, blink: PUPPETS[base].blink && `${novo}_pisca`, rest: null };
}

export const LORENA = {
  px: 126, // pixels da ilustração por unidade de cenário: menor = Lorena maior
  views: {
    frente: { art: 'lorena_corpo', bones: { foot: [104, 332], hip: 268, ankle: 300, legs: [[62, 34], [145, 34]] } },
    joia: { art: 'lorena_joia', side: 1, bones: { foot: [82, 330], neck: [82, 112], head: { below: 104, x0: 60, x1: 112, not: [128, 90, 170, 170] }, dome: [84, 58, 66] } },
    lado: { art: 'lorena_lado', side: 1, bones: { foot: [70, 322], hip: 262, ankle: 296, legs: [[62, 24], [104, 16]], neck: [78, 106], head: { below: 98 }, dome: [76, 54, 62] } },
    costas: { art: 'lorena_costas', bones: { foot: [75, 322], hip: 262, ankle: 296, legs: [[48, 26], [102, 26]], neck: [75, 112], head: { below: 100 }, dome: [75, 55, 66] } },
  },
  // Cabeças soltas: o brinco é a referência para encaixar no corpo.
  neck: [102, 124], ear: [69, 100],
  heads: { sorri: ['cab_sorri', 61, 105], ri: ['cab_ri', 51, 106], pisca: ['cab_pisca', 54, 109], oh: ['cab_oh', 49, 107], uau: ['cab_uau', 52, 110] },
};
