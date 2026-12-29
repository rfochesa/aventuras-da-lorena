import { el, icon } from './dom.js';
import { COLLECTION, GOATS, goatById, HOME_GOATS } from '../data/goats.js';
import { PRIZES } from '../data/config.js';
import { confetti } from './confetti.js';
import { ART } from '../engine/art.js';
import { STAGES } from '../data/recipes.js';
import { PHASES } from '../games/capture/phases.js';

const ACHIEVEMENTS = { 'primeiras-amigas': 'Primeiras amigas', 'colecao-completa': 'Coleção completa', 'master-chef': 'Master Chef', 'rainha-do-quiz': 'Rainha do Quiz' };

// Janelas do jogo. Sempre com um botão grande e claro para continuar.
export class Dialogs {
  constructor(game, photos) { this.game = game; this.photos = photos; }

  open({ photo, title, body, buttons, color = '', dismiss }) {
    document.querySelector('dialog')?.close();
    const box = el(`dialog.janela${color ? `.${color}` : ''}`);
    box.append(
      ...(photo ? [el('div.foto', {}, el('img', { src: photo, alt: '' }))] : []),
      el('div.miolo', {}, el('h2', {}, title), ...body,
        el('div.botoes', {}, ...buttons.map(([text, action, quiet]) => el(`button.grande${quiet ? '.discreto' : ''}`, { onclick: () => { this.game.audio.click(); box.close(); action?.(); } }, text)))),
    );
    // Tocar fora da janela ou no botão voltar do celular.
    const leave = () => { box.close(); dismiss?.(); };
    box.addEventListener('close', () => box.remove());
    box.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
    box.addEventListener('click', (e) => { if (e.target === box) leave(); });
    document.body.append(box);
    box.showModal();
    box.scrollTop = 0; box.querySelectorAll('*').forEach((n) => { n.scrollTop = 0; }); // o foco no botão rolava a janela até o fim
  }

  attraction(a) {
    this.open({
      photo: this.photos[a.id], title: a.title, color: a.color,
      body: [el('p', {}, a.about), el('p.aviso', {}, a.status)],
      buttons: [['Voltar para a fazenda']],
    });
  }

  allFriends() {
    this.game.audio.fanfare();
    this.open({
      photo: this.photos.soneca, title: 'Todas são suas amigas!', color: 'sol',
      body: [el('p', {}, 'Pipoca, Paçoca, Soneca e Fofoca adoraram o carinho.'), el('p.premio', {}, icon('moeda'), `Você ganhou ${PRIZES.firstFriends} moedas`)],
      buttons: [['Oba!']],
    });
  }

  progress() {
    const { coins, friends, collection, melons, achievements } = this.game.state.data;
    this.open({
      title: 'Coleção da Lorena',
      body: [
        el('p.premio', {}, icon('moeda'), coins === 1 ? '1 moeda' : `${coins} moedas`),
        el('ul.album', {}, ...GOATS.map((g) => {
          const met = friends.includes(g.id) || collection.includes(g.id);
          return el(`li${met ? '' : '.falta'}`, {}, el('img', { src: this.photos[g.id], alt: '' }), el('b', {}, g.name), el('small', {}, met ? g.trait : HOME_GOATS.includes(g) ? 'Falta um carinho' : 'Prêmio da Captura'));
        })),
        melons ? el('p.premio', {}, el('img.fatia', { src: ART.melancia, alt: '' }), melons === 1 ? '1 melancia coroada' : `${melons} melancias coroadas`) : null,
        this.game.state.data.quizWins ? el('p.premio', {}, el('img.fatia.coroa', { src: ART.q_dourada, alt: '' }), this.game.state.data.quizWins === 1 ? 'Rainha do Quiz' : `Rainha do Quiz: ${this.game.state.data.quizWins} vezes`) : null,
        el('p.aviso', {}, achievements.length ? `Conquistas: ${achievements.map((a) => ACHIEVEMENTS[a]).filter(Boolean).join(', ')}` : 'Faça carinho nas quatro para ganhar moedas.'),
      ].filter(Boolean),
      buttons: [['Voltar para a fazenda'], ['Começar do zero', () => this.confirmReset(), true]],
    });
  }

  // Escolha de fase. Quem ainda não venceu a primeira nem passa por aqui.
  pickPhase(kind, done, rows, onPick) {
    const last = Math.min(done, rows.length - 1);
    this.open({
      photo: this.photos[kind], title: kind === 'capture' ? 'Captura das Cabritinhas' : 'MasterChef da Lorena', color: 'sol',
      body: [el('div.fases', {}, ...rows.map((text, i) => el(`button.fase${i <= last ? '' : '.fechada'}`, { disabled: i > last, onclick: () => { this.game.audio.click(); document.querySelector('dialog')?.close(); onPick(i); } },
        el('b', {}, `Fase ${i + 1}`), el('span', {}, text), icon(i < done ? 'certo' : i <= last ? 'jogar' : 'cadeado'))))],
      buttons: [['Voltar para a fazenda', null, true]],
    });
  }

  phases(done, onPick) { this.pickPhase('capture', done, PHASES.map((p) => `${p.quirks.length} cabritinhas`), onPick); }
  stages(done, onPick) { this.pickPhase('masterchef', done, STAGES.map((s) => s.title), onPick); }

  // Prêmio master: a melancia da Lorena.
  melon({ coins, again, leave }) {
    this.game.audio.fanfare();
    this.open({
      title: 'Prêmio Master!', color: 'melancia', dismiss: leave,
      body: [
        el('img.premiada', { src: ART.melancia, alt: 'Lorena e as cabritinhas em volta de uma melancia com coroa e laço' }),
        el('p', {}, 'A sopa de agnoline conquistou todo mundo. A melancia coroada é sua!'),
        el('p.premio', {}, icon('moeda'), `Você ganhou ${coins} moedas`),
      ],
      buttons: [['Voltar para a fazenda', leave], ['Cozinhar de novo', again, true]],
    });
    confetti(document.querySelector('dialog'));
  }

  quizWon({ coins, again, leave }) {
    this.game.audio.fanfare();
    this.open({
      photo: ART.q_dourada, title: 'Rainha do Quiz!', color: 'noite', dismiss: leave,
      body: [
        el('p', {}, 'Dez perguntas, dez acertos! A Cabrita Dourada empresta a coroa dela para você.'),
        el('p.premio', {}, icon('moeda'), `Você ganhou ${coins} moedas`),
      ],
      buttons: [['Jogar de novo', again], ['Voltar para a fazenda', leave, true]],
    });
    confetti(document.querySelector('dialog'));
  }

  phaseWon(i, { gifts, coins, complete }, { next, leave }) {
    const last = i === PHASES.length - 1, names = gifts.map((id) => goatById(id).name), n = this.game.state.data.collection.length;
    this.open({
      photo: this.photos[gifts.length === 1 ? gifts[0] : gifts.length ? '' : 'fofoca'], title: complete ? 'Coleção completa!' : `Fase ${i + 1} completa!`, color: 'sol', dismiss: leave,
      body: [
        gifts.length > 1 ? el('ul.album.novas', {}, ...gifts.map((id) => el('li', {}, el('img', { src: this.photos[id], alt: '' }), el('b', {}, goatById(id).name)))) : null,
        el('p', {}, complete ? `${names[0]} chegou! Todas as cabritinhas são suas e a fazenda ganhou bandeirinhas de festa.`
          : gifts.length ? `${names.length > 1 ? 'Elas entraram' : `${names[0]} entrou`} para a sua coleção!` : 'Todas as cabritinhas estão em casa. Muito bem!'),
        gifts.length && !complete ? el('p', {}, el('b', {}, `Coleção: ${n} de ${COLLECTION.length}`)) : null,
        el('p.premio', {}, icon('moeda'), `Você ganhou ${coins} moedas`),
      ].filter(Boolean),
      buttons: last ? [[n < COLLECTION.length ? 'Ganhar mais uma' : 'Jogar de novo', next], ['Ver a fazenda', leave, true]] : [['Próxima fase', next], ['Ver a fazenda', leave, true]],
    });
  }

  confirmReset() {
    this.open({
      title: 'Começar do zero?',
      body: [el('p', {}, 'As moedas e o álbum das cabritinhas serão apagados.')],
      buttons: [['Não, manter tudo'], ['Sim, apagar', () => { this.game.state.reset(); this.game.scenes.go('fazenda'); }, true]],
    });
  }
}
