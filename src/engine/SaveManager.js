// Salva e carrega o progresso no aparelho (LocalStorage).
// Se o navegador bloquear, o jogo continua funcionando sem salvar.
export class SaveManager {
  constructor(key) { this.key = key; }

  load() {
    try { return JSON.parse(localStorage.getItem(this.key)) || null; } catch { return null; }
  }

  save(data) {
    try { localStorage.setItem(this.key, JSON.stringify(data)); return true; } catch { return false; }
  }

  clear() {
    try { localStorage.removeItem(this.key); } catch { /* sem armazenamento */ }
  }
}
