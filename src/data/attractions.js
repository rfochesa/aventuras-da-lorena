// As atrações do menu. Quando um minigame ficar pronto, basta preencher "scene"
// com o nome da cena registrada em main.js, e o botão passa a abrir o jogo.
export const ATTRACTIONS = [
  {
    id: 'capture', scene: 'captura', goat: 'fofoca', color: 'sol',
    title: 'Captura das Cabritinhas', short: 'Leve todas para o cercado',
    about: 'As cabritinhas vão se espalhar pelo pasto. Clique em uma, ela segue a Lorena até o cercado, e o portão fecha sozinho. Tudo no seu tempo.',
  },
  {
    id: 'masterchef', scene: 'cozinha', goat: 'pacoca', color: 'tomate',
    title: 'MasterChef da Lorena', short: 'Cozinhe para as juradas',
    about: 'Lasanha, polenta, galeto, sopa... Escolha os ingredientes, monte o prato e confirme. As cabritinhas são as juradas, e elas têm opinião sobre tudo.',
  },
  {
    id: 'quiz', scene: null, goat: 'pipoca', color: 'noite',
    title: 'Quiz das Cabritinhas', short: 'Dez perguntas no palco',
    about: 'Uma cabritinha de gravata apresenta, a plateia de cabritinhas torce, e você responde dez perguntas fáceis com ajudas generosas.',
    status: 'É a próxima atração que vamos construir.',
  },
];
