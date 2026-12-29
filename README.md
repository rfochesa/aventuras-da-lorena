# Aventuras da Lorena

Jogo em três atrações com um motor único (Vite + Three.js). Funciona no navegador e, mais adiante, em APK.

- `npm install` e `npm run dev`: abre o jogo para desenvolver.
- `npm run build`: gera `dist/index.html`, um arquivo só, que abre com dois cliques e sem internet.

Onde mexer: nome do jogo em `src/data/config.js`, cabritinhas em `src/data/goats.js`, menu em `src/data/attractions.js`,
ilustrações em `src/assets/arte`, juntas que se mexem em `src/data/puppets.js`. Uma atração nova é uma cena registrada em `src/main.js`.

APK: a pasta `dist` já serve de conteúdo para o Capacitor (caminhos relativos, fontes e arte embutidas).

Captura: fases e prêmios em `src/games/capture/phases.js`, travessuras em `src/games/capture/CaptureBrain.js`, cena em `src/scenes/CaptureScene.js`.
As pelagens da coleção saem de `preparo-das-artes/novas.py`.

MasterChef: pratos, fases, prêmio e nota mínima em `src/data/recipes.js`; cena em `src/scenes/KitchenScene.js`; painel em `src/ui/KitchenHUD.js`.
Quiz: as perguntas e dicas ficam em `src/data/questions.js` (a certa vem primeiro; o jogo sorteia a ordem); cena em `src/scenes/QuizScene.js`; painel em `src/ui/QuizHUD.js`.
Roupas: preços e juntas em `src/data/outfits.js`; desenhos `r_<id>` em `src/assets/arte`, feitos por `preparo-das-artes/roupas.py` e `montar_roupas.py`. Medalhas: `src/data/achievements.js`.
Para trocar uma arte, substitua o arquivo de mesmo nome em `src/assets/arte` (`prato_*`, `i_*`). A cozinha e os itens provisórios saem de `preparo-das-artes/blender`.

## Loja e enfeites

Os botões de roupa são o dinheiro do jogo (no código, `coins`). Roupas: `src/data/outfits.js`. Enfeites (preço, lugar, falas): `src/data/decor.js`; partes que se mexem em `src/scenes/farm/decor.js`. Recorte da prancha: `preparo-das-artes/enfeites.py`.
