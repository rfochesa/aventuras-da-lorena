import { defineConfig } from 'vite';

// Junta JS, CSS e fontes dentro do index.html. Assim o jogo abre com dois
// cliques no arquivo, funciona sem internet e entra direto no futuro APK.
function arquivoUnico() {
  return {
    name: 'arquivo-unico',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html'];
      for (const [nome, item] of Object.entries(bundle)) {
        if (nome.endsWith('.js')) {
          const code = item.code.replace(/<\/script/g, '<\\/script');
          html.source = html.source.replace(new RegExp(`<script[^>]*src="[^"]*${nome}"[^>]*></script>`), '');
          html.source = html.source.replace('</body>', () => `<script type="module">${code}</script>\n</body>`);
          delete bundle[nome];
        } else if (nome.endsWith('.css')) {
          html.source = html.source.replace(new RegExp(`<link[^>]*href="[^"]*${nome}"[^>]*>`), () => `<style>${item.source}</style>`);
          delete bundle[nome];
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  build: { assetsInlineLimit: 10_000_000, chunkSizeWarningLimit: 2000, modulePreload: false },
  plugins: [arquivoUnico()],
});
