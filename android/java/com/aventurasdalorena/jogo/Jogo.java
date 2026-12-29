package com.aventurasdalorena.jogo;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Mostra o jogo (assets/index.html) em tela cheia, sem internet. */
public class Jogo extends Activity {
    // Endereço reservado pelo Android para páginas embutidas. NÃO mudar: o progresso salvo fica preso a ele.
    static final String CASA = "https://appassets.androidplatform.net/";
    static final int NAVEGADOR_MINIMO = 111;

    // Voltar: fecha a janela aberta; num jogo, leva para a fazenda; na fazenda ou na capa, sai.
    static final String VOLTAR =
        "(function(){var d=document.querySelector('dialog');"
        + "if(d){d.dispatchEvent(new Event('cancel',{cancelable:true}));return 'ficou'}"
        + "var m=document.querySelector('nav.atracoes');"
        + "if(!m||m.offsetParent||document.getElementById('capa'))return 'sair';"
        + "history.back();return 'ficou'})()";

    WebView web;

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        FrameLayout moldura = new FrameLayout(this);
        moldura.setBackgroundColor(getColor(R.color.ceu));
        setContentView(moldura);
        if (Build.VERSION.SDK_INT >= 35) {
            // O Android 15 desenha por baixo das barras do sistema; aqui o jogo fica entre elas.
            moldura.setOnApplyWindowInsetsListener((v, i) -> {
                Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::voltar);
        }
        if (navegadorAntigo()) return;

        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.ceu));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // as letras do jogo já são grandes; a letra gigante do celular quebraria as telas
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().equals(CASA)) {
                    try {
                        return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                    } catch (IOException e) { /* cai no vazio abaixo */ }
                }
                return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }

            // Se o celular ficar sem memória e derrubar a página, abre de novo em vez de fechar.
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                ((ViewGroup) v.getParent()).removeView(v);
                v.destroy();
                web = null;
                recreate();
                return true;
            }
        });
        moldura.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(CASA);
    }

    void voltar() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript(VOLTAR, r -> { if (!"\"ficou\"".equals(r)) moveTaskToBack(true); });
    }

    @Override
    public void onBackPressed() { voltar(); }

    @Override
    protected void onPause() { if (web != null) web.onPause(); super.onPause(); }

    @Override
    protected void onResume() { super.onResume(); if (web != null) web.onResume(); }

    @Override
    protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    /** O jogo usa o navegador interno do Android. Se estiver muito velho, explica como atualizar. */
    boolean navegadorAntigo() {
        PackageInfo p = WebView.getCurrentWebViewPackage();
        int versao = 0;
        try { versao = Integer.parseInt(p.versionName.split("\\.")[0]); } catch (RuntimeException e) { /* desconhecida */ }
        if (p != null && (versao == 0 || versao >= NAVEGADOR_MINIMO)) return false;
        String pacote = p == null ? "com.google.android.webview" : p.packageName;
        new AlertDialog.Builder(this)
            .setTitle("Falta uma atualização")
            .setMessage("Para o jogo abrir, atualize este item na Play Store e depois abra o jogo de novo.")
            .setPositiveButton("Atualizar", (d, w) -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pacote))); }
                catch (RuntimeException e) { /* sem Play Store */ }
                finish();
            })
            .setOnCancelListener(d -> finish())
            .show();
        return true;
    }
}
