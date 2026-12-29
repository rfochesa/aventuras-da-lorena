import { el, icon } from './dom.js';
import { COLLECTION, GOATS, goatById, HOME_GOATS } from '../data/goats.js';
import { PRIZES } from '../data/config.js';
import { confetti } from './confetti.js';
import { ART } from '../engine/art.js';
import { STAGES } from '../data/recipes.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { OUTFITS, outfitPhoto } from '../data/outfits.js';
import { DECOR } from '../data/decor.js';
import { PHASES } from '../games/capture/phases.js';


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

  // Prêmio em botões de roupa. Até a primeira compra, explica para que servem.
  prize(n) {
    return [el('p.premio', {}, icon('botao'), `Você ganhou ${n} botões`), this.game.state.data.outfits.length > 1 || this.game.state.data.decor.length ? null : el('p.explica', {}, 'Com os botões você compra roupas e enfeites na Loja da fazenda.')];
  }

  allFriends() {
    this.game.audio.fanfare();
    this.open({
      photo: ART.lorena_coracao, title: 'Todas são suas amigas!', color: 'sol',
      body: [el('p', {}, 'Pipoca, Paçoca, Soneca e Fofoca adoraram o carinho.'), ...this.prize(PRIZES.firstFriends)],
      buttons: [['Oba!']],
    });
  }

  // Álbum da Lorena: quatro páginas, uma por vez.
  progress(page = 'cabritas') {
    const { state } = this.game, body = el('div.pagina');
    const pages = { roupas: 'Roupas', enfeites: 'Enfeites', cabritas: 'Cabritas', medalhas: 'Medalhas' };
    const tabs = Object.fromEntries(Object.entries(pages).map(([id, name]) => [id, el('button', { onclick: () => { this.game.audio.click(); show(id); } }, name)]));
    const coins = el('p.premio');
    const show = (id) => {
      for (const [k, b] of Object.entries(tabs)) b.ariaPressed = String(k === id);
      const n = state.data.coins;
      coins.replaceChildren(icon('botao'), n === 1 ? '1 botão' : `${n} botões`);
      body.closest('dialog').querySelector('h2').textContent = ['roupas', 'enfeites'].includes(id) ? 'Loja da Lorena' : 'Álbum da Lorena';
      const same = this.page === id && body.firstChild; this.page = id;
      body.replaceChildren(...this[id](show)); if (!same) body.closest('dialog').scrollTop = 0;
    };
    this.open({ title: 'Álbum da Lorena', body: [coins, el('div.abas', {}, ...Object.values(tabs)), body], buttons: [['Voltar para a fazenda']] });
    show(page);
  }

  cabritas() {
    const { friends, collection } = this.game.state.data;
    return [el('ul.album', {}, ...GOATS.map((g) => {
      const met = friends.includes(g.id) || collection.includes(g.id);
      return el(`li${met ? '' : '.falta'}`, {}, el('img', { src: this.photos[g.id], alt: '' }), el('b', {}, g.name), el('small', {}, met ? g.trait : HOME_GOATS.includes(g) ? 'Falta um carinho' : 'Prêmio da Captura'));
    }))];
  }

  medalhas() {
    const d = this.game.state.data, extra = [d.melons ? `Melancias coroadas: ${d.melons}` : null, d.records.quiz ? `Recorde no Quiz: ${d.records.quiz} ${d.records.quiz === 1 ? 'acerto seguido' : 'acertos seguidos'}` : null].filter(Boolean);
    return [
      ...extra.map((t) => el('p.recorde', {}, t)),
      el('ul.medalhas', {}, ...ACHIEVEMENTS.map((a) => {
        const has = d.achievements.includes(a.id), got = a.got(d);
        return el(`li${has ? '.tem' : ''}`, {}, el('span.disco', {}, el('img', { src: ART[a.art], alt: '' })), el('span', {}, el('b', {}, a.name), el('small', {}, has ? 'Conquistada!' : a.how), !has && a.of > 1 ? el('small.falta', {}, `${got} de ${a.of}`) : null));
      })),
      el('button.grande.discreto', { onclick: () => { this.game.audio.click(); this.confirmReset(); } }, 'Começar o jogo do zero'),
    ];
  }

  roupas(show) {
    const { state, audio } = this.game, d = state.data;
    return [el('p.explica', {}, 'Junte botões nas brincadeiras e troque por roupas.'), el('ul.album.roupas', {}, ...OUTFITS.map((o) => {
      const has = d.outfits.includes(o.id), using = d.outfit === o.id, free = o.need?.(d), short = !has && !o.need && d.coins < o.price;
      const label = using ? 'Vestindo' : has || free ? 'Vestir' : o.need ? o.how : short ? `Faltam ${o.price - d.coins}` : `${o.price}`;
      const button = el(`button.vestir${using ? '.atual' : ''}`, { disabled: using || short || (o.need && !has && !free), onclick: () => {
        state.update({ outfits: has ? d.outfits : [...d.outfits, o.id], outfit: o.id, coins: d.coins - (has || o.need ? 0 : o.price) });
        if (has) audio.click(); else audio.coin();
        show('roupas');
      } }, has || using || o.need ? null : icon('botao'), label);
      if (!has && !o.need && !short) button.ariaLabel = `Comprar ${o.name} por ${o.price} botões`;
      return el(`li${using ? '.uso' : ''}`, {}, el('img', { src: ART[outfitPhoto(o)], alt: '' }), el('b', {}, o.name), button);
    }))];
  }

  enfeites() {
    const { state, audio } = this.game, d = state.data;
    return [el('p.explica', {}, 'O enfeite aparece na fazenda na mesma hora.'), el('ul.album.roupas.enfeites', {}, ...DECOR.map((o) => {
      const has = d.decor.includes(o.id), short = d.coins < o.price;
      const button = el(`button.vestir${has ? '.atual' : ''}`, { disabled: has || short, onclick: (e) => {
        e.target.closest('dialog').close(); audio.coin();
        state.update({ decor: [...d.decor, o.id], coins: d.coins - o.price });
      } }, has ? null : icon('botao'), has ? 'Na fazenda' : short ? `Faltam ${o.price - d.coins}` : `${o.price}`);
      if (!has && !short) button.ariaLabel = `Comprar ${o.name} por ${o.price} botões`;
      return el(`li${has ? '.uso' : ''}`, {}, el('img', { src: ART[`e_${o.id}`], alt: '' }), el('b', {}, o.name), button);
    }))];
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
        ...this.prize(coins),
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
        ...this.prize(coins),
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
        ...this.prize(coins),
      ].filter(Boolean),
      buttons: last ? [[n < COLLECTION.length ? 'Ganhar mais uma' : 'Jogar de novo', next], ['Ver a fazenda', leave, true]] : [['Próxima fase', next], ['Ver a fazenda', leave, true]],
    });
  }

  // Faixa que desce do alto quando uma medalha é conquistada. Some sozinha.
  medal(a, coins) {
    this.queue = (this.queue || Promise.resolve()).then(() => new Promise((next) => {
      const box = el('div.faixa', { role: 'status' }, el('span.disco', {}, el('img', { src: ART[a.art], alt: '' })), el('span', {}, el('small', {}, `Nova medalha! Mais ${coins} botões`), el('b', {}, a.name)));
      // Uma janela aberta fica por cima de tudo, então a faixa entra nela.
      (document.querySelector('dialog') || document.body).append(box);
      this.game.audio.coin();
      setTimeout(() => { box.remove(); next(); }, 4200);
    }));
  }

  confirmReset() {
    this.open({
      photo: ART.lorena_pensa, title: 'Começar do zero?',
      body: [el('p', {}, 'Os botões, as cabritinhas, as medalhas, as roupas e os enfeites serão apagados.')],
      buttons: [['Não, manter tudo'], ['Sim, apagar', () => { this.game.state.reset(); this.game.scenes.go('fazenda'); }, true]],
    });
  }
}
