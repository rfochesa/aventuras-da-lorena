// Troca de telas. Cada cena tem: enter(), exit(), update(dt), resize(w, h, insets),
// tap(raycaster) e hover(raycaster), além de "scene" e "camera" do Three.js.
export class SceneManager {
  constructor(game) {
    this.game = game;
    this.factories = {};
    this.current = null;
    this.curtain = document.getElementById('cortina');
  }

  register(name, factory) { this.factories[name] = factory; }

  async go(name, data) {
    if (this.busy) return;
    this.busy = true;
    this.curtain.classList.remove('aberta');
    if (this.current) await wait(350);
    this.current?.exit?.();
    this.current = this.factories[name](this.game, data);
    this.onChange?.(name);
    this.current.enter?.();
    this.game.resize();
    this.curtain.classList.add('aberta');
    this.busy = false;
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
