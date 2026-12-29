// O progresso da Lorena, compartilhado por todas as atrações.
const EMPTY = () => ({
  version: 1,
  coins: 0,
  friends: [],        // cabritinhas que já ganharam carinho
  achievements: [],
  collection: [],     // cabritinhas ganhas na Captura
  capturePhase: 0,    // última fase vencida na Captura
  dishes: {},         // melhor nota de cada prato no MasterChef
  chefStage: 0,       // última fase vencida no MasterChef
  melons: 0,          // melancias de ouro ganhas
  helps: { dica: 1, pulo: 3, cartas: 1 }, // ajudas guardadas do Quiz
  quizSeen: [],       // últimas perguntas que já apareceram
  quizWins: 0,        // vezes que acertou as dez seguidas
  outfits: ['fazenda'],
  outfit: 'fazenda',
  decor: [],          // enfeites comprados para a fazenda
  records: {},        // recorde por atração
  sound: true,
});

export class GameState {
  constructor(saver) {
    this.saver = saver;
    this.listeners = new Set();
    // Campos novos ganham o valor inicial mesmo em progresso salvo antigo.
    this.data = { ...EMPTY(), ...(saver.load() || {}) };
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  update(change) {
    Object.assign(this.data, change);
    this.saver.save(this.data);
    this.listeners.forEach((fn) => fn(this.data));
  }

  addCoins(n) { this.update({ coins: this.data.coins + n }); }

  addFriend(id) {
    if (this.data.friends.includes(id)) return false;
    this.update({ friends: [...this.data.friends, id] });
    return true;
  }

  unlock(id) {
    if (this.data.achievements.includes(id)) return false;
    this.update({ achievements: [...this.data.achievements, id] });
    return true;
  }

  setRecord(game, score) {
    if (score <= (this.data.records[game] ?? -Infinity)) return false;
    this.update({ records: { ...this.data.records, [game]: score } });
    return true;
  }

  reset() {
    const { sound } = this.data;
    this.saver.clear();
    this.update({ ...EMPTY(), sound });
  }
}
