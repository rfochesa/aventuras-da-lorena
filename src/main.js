import '@fontsource-variable/grandstander/wght.css';
import '@fontsource-variable/nunito/wght.css';
import './styles.css';
import { Game } from './engine/Game.js';
import { CaptureScene } from './scenes/CaptureScene.js';
import { PHASES } from './games/capture/phases.js';
import { KitchenScene } from './scenes/KitchenScene.js';
import { STAGES } from './data/recipes.js';
import { QuizScene } from './scenes/QuizScene.js';
import { FarmScene } from './scenes/FarmScene.js';
import { ART, loadArt } from './engine/art.js';
import { ATTRACTIONS } from './data/attractions.js';
import { COLLECTION, GOATS } from './data/goats.js';
import { MainMenu } from './ui/MainMenu.js';
import { GameHUD } from './ui/GameHUD.js';
import { showCover } from './ui/Cover.js';
import { Dialogs } from './ui/Dialogs.js';

async function start() {
  await loadArt();
  const game = new Game(document.getElementById('palco'));
  // Fotos dos botões e do álbum: as mesmas ilustrações do jogo.
  const photos = Object.fromEntries([...ATTRACTIONS.map((a) => [a.id, ART[a.goat]]), ...GOATS.map((g) => [g.id, ART[g.id]])]);
  const dialogs = new Dialogs(game, photos);

  // Cada minigame entra aqui com uma linha: game.scenes.register('captura', ...)
  game.scenes.register('fazenda', () => new FarmScene(game, { onAllFriends: () => dialogs.allFriends() }));

  game.scenes.register('captura', (_, phase) => new CaptureScene(game, phase, { onWin: winPhase, onLeave: () => game.scenes.go('fazenda') }));

  // Guarda o resultado e entrega o prêmio. Repetir uma fase também rende moedas.
  function winPhase(i) {
    const { state } = game, { data } = state, p = PHASES[i], first = data.capturePhase <= i, coins = first ? p.coins : 5;
    const gifts = COLLECTION.map((g) => g.id).filter((id) => !data.collection.includes(id)).slice(0, first ? p.gift : 1);
    const collection = [...data.collection, ...gifts], complete = gifts.length > 0 && collection.length === COLLECTION.length;
    state.update({ collection, coins: data.coins + coins, capturePhase: Math.max(data.capturePhase, i + 1) });
    if (complete) state.unlock('colecao-completa');
    dialogs.phaseWon(i, { gifts, coins, complete }, { next: () => game.scenes.go('captura', Math.min(i + 1, PHASES.length - 1)), leave: () => game.scenes.go('fazenda') });
  }

  game.scenes.register('cozinha', (_, stage) => new KitchenScene(game, stage, { onPass: passStage, onLeave: () => game.scenes.go('fazenda') }));

  function passStage(i, kitchen) {
    const { state } = game, { data } = state, first = data.chefStage <= i, coins = first ? STAGES[i].coins : 5, last = i === STAGES.length - 1;
    state.update({ coins: data.coins + coins, chefStage: Math.max(data.chefStage, i + 1), melons: data.melons + (last ? 1 : 0) });
    const next = () => game.scenes.go('cozinha', i + 1), leave = () => game.scenes.go('fazenda');
    if (last) state.unlock('master-chef');
    kitchen.hud.verdict({ ...kitchen.verdict, passed: true, coins }, last ? [['Receber o prêmio', () => dialogs.melon({ coins, again: () => game.scenes.go('cozinha', i), leave })]] : [['Próxima fase', next], ['Outro prato', () => kitchen.offer(), true]]);
  }

  game.scenes.register('quiz', () => new QuizScene(game, { onWin: winQuiz, onLeave: () => game.scenes.go('fazenda') }));

  function winQuiz() {
    const { state } = game, { data } = state, coins = data.quizWins ? 15 : 40;
    state.update({ coins: data.coins + coins, quizWins: data.quizWins + 1 });
    state.unlock('rainha-do-quiz');
    dialogs.quizWon({ coins, again: () => game.scenes.go('quiz'), leave: () => game.scenes.go('fazenda') });
  }

  const choose = (a) => {
    if (a.id === 'capture') {
      const done = game.state.data.capturePhase, play = (i) => game.scenes.go('captura', i);
      return done ? dialogs.phases(done, play) : play(0);
    }
    if (a.id === 'masterchef') {
      const done = game.state.data.chefStage, play = (i) => game.scenes.go('cozinha', i);
      return done ? dialogs.stages(done, play) : play(0);
    }
    return a.scene ? game.scenes.go(a.scene) : dialogs.attraction(a);
  };

  const hud = new GameHUD(game, { onProgress: () => dialogs.progress() });
  const menu = new MainMenu(game, { photos, hud, onChoose: choose });
  game.scenes.onChange = (name) => menu.show(name === 'fazenda');

  game.scenes.go('fazenda');
  game.start();
  showCover(game, () => game.scenes.current.welcome());
  window.jogo = game;
}

start().catch((erro) => {
  console.error(erro);
  document.querySelector('#cortina p').textContent = 'Este aparelho não conseguiu abrir o cenário 3D. Tente em outro navegador, como o Chrome.';
});
