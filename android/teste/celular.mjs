// Joga no emulador, sem internet, e confere o que só existe no aplicativo: voltar, progresso, som e telas.
// Uso: node android/teste/celular.mjs teste.apk final.apk pasta-das-fotos
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const [, , APK, FINAL, FOTOS] = process.argv, ID = 'com.aventurasdalorena.jogo';
mkdirSync(FOTOS, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 });
const sh = (c) => adb('shell', c).toString().trim();
const zzz = (s) => new Promise((r) => setTimeout(r, s * 1000));
const foto = (n) => writeFileSync(`${FOTOS}/${n}.png`, adb('exec-out', 'screencap', '-p'));
const abrir = () => sh(`am start -W -n ${ID}/.Jogo`);
const voltar = async () => { sh('input keyevent BACK'); await zzz(3); };
const naFrente = () => /ResumedActivity.*com\.aventurasdalorena/.test(sh('dumpsys activity activities | grep -i ResumedActivity'));
const diario = () => { try { return sh('logcat -d -t 3000 | grep -iE "lorena|chromium|DEBUG|lowmemory|killed|am_kill|libc|gone|render" | tail -60'); } catch { return 'o celular simulado inteiro caiu'; } };
let fechando = false; const erros = []; let falhas = 0, pagina;
const confere = (nome, ok) => { console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}`); if (!ok) falhas++; };

async function ate(f, s = 60) {
  for (const fim = Date.now() + s * 1000; Date.now() < fim; await zzz(1)) { try { const r = await f(); if (r) return r; } catch { /* ainda não */ } }
  return false;
}
async function ligar() {
  await ate(() => {
    const s = sh('cat /proc/net/unix').match(/webview_devtools_remote_\d+/g);
    if (s) adb('forward', 'tcp:9333', `localabstract:${s.at(-1)}`);
    return s;
  });
  const alvo = await ate(async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find((p) => p.type === 'page'));
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), espera = new Map(); let n = 0;
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    espera.get(m.id)?.(m.result); espera.delete(m.id);
  };
  ws.onclose = () => { for (const r of espera.values()) r(undefined); espera.clear(); if (!fechando) { falhas++; console.log('FALHA a página caiu\n' + diario()); } };
  const manda = (method, params = {}) => new Promise((r) => { if (ws.readyState !== 1) return r(undefined); espera.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await manda('Runtime.enable');
  pagina = async (expression) => (await manda('Runtime.evaluate', { expression, returnByValue: true }))?.result?.value;
  return ate(() => pagina('!!window.jogo && !!document.querySelector("#capa .jogar")'), 90);
}
const fazenda = () => pagina('!!document.querySelector("nav.atracoes")?.offsetParent');
const reabrir = async () => { fechando = true; sh(`am force-stop ${ID}`); await zzz(1); fechando = false; abrir(); return ligar(); };

sh('settings put system font_scale 1.5');
sh('cmd connectivity airplane-mode enable');
adb('install', '-r', APK);
console.log('WebView', sh('dumpsys webviewupdate | grep -i "current webview"'));
abrir();
confere('abre na capa sem internet', await ligar());
await zzz(4); foto('1-capa');

// Toque de verdade no botão JOGAR.
const [x, y, h, d] = await pagina('(()=>{const r=document.querySelector(".jogar").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,innerHeight,devicePixelRatio]})()');
const alt = +[...sh('wm size').matchAll(/x(\d+)/g)].at(-1)[1];
sh(`input tap ${Math.round(x * d)} ${Math.round(y * d + (alt - h * d) * 0.6)}`);
const entrouNaFazenda = await ate(async () => (await fazenda()) && !(await pagina('!!document.querySelector("#capa")')), 30);
await zzz(2); foto('2-fazenda');
confere('toque no JOGAR abre a fazenda', entrouNaFazenda);
confere('som ligado', (await pagina('jogo.audio.ctx?.state')) === 'running');

await pagina('document.querySelector(".armario").click()'); await zzz(2); foto('3-loja');
confere('loja aberta', await pagina('!!document.querySelector("dialog")'));
await voltar();
confere('voltar fecha a loja e fica na fazenda', (await ate(async () => (await pagina('!!document.querySelector("dialog")')) === false, 15)) && (await fazenda()) && naFrente());

const atracao = async (i, nome) => {
  await pagina(`document.querySelectorAll(".atracao")[${i}].click()`);
  const entrou = await ate(async () => (await fazenda()) === false, 25); await zzz(4); foto(`${4 + i}-${nome}`);
  confere(`${nome} abre`, entrou);
};
const sair = async (nome) => { await voltar(); confere(`voltar sai de ${nome} para a fazenda`, (await ate(fazenda, 20)) && naFrente()); };
await atracao(1, 'masterchef'); await sair('masterchef');
await atracao(2, 'quiz');
// Sair pelo botão da tela não pode atrapalhar o voltar depois.
await pagina('document.querySelector(".voltar").click()');
confere('botão Fazenda da tela funciona', await ate(fazenda, 15));
await zzz(2); await atracao(2, 'quiz'); await sair('quiz');
await voltar();
confere('voltar na fazenda sai do jogo', !naFrente());
abrir(); await zzz(2);
confere('volta para onde estava', naFrente() && (await fazenda()));

await pagina('jogo.state.update({ coins: 77 })'); await zzz(6);
confere('progresso continua depois de fechar', (await reabrir()) && (await pagina('jogo.state.data.coins')) === 77);
fechando = true; adb('install', '-r', APK);
confere('progresso continua depois de atualizar', (await reabrir()) && (await pagina('jogo.state.data.coins')) === 77);
confere(`sem erros no jogo ${erros.join(' | ')}`, !erros.length);

fechando = true; adb('install', '-r', FINAL); sh(`am force-stop ${ID}`); abrir(); await zzz(12); foto('7-versao-final');
confere('versão final abre', naFrente());
sh('input keyevent HOME'); sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); abrir(); await zzz(6); foto('8-deitado');
// A Captura vem por último: nos Androids 15 e 16 o emulador do GitHub, desenhando sem placa de vídeo, cai inteiro nela.
sh('settings put system user_rotation 0'); fechando = true; adb('install', '-r', APK);
await reabrir(); await pagina('document.querySelector(".jogar").click()'); await zzz(3);
await atracao(0, 'captura'); await sair('captura');
process.exit(falhas ? 1 : 0);
