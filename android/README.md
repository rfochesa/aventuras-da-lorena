# Aplicativo Android

Uma tela só (`java/.../Jogo.java`) que mostra o `dist/index.html` de dentro do aplicativo. Não pede nenhuma permissão, nem internet.

- **Versão nova:** some 1 em `CODIGO` (`versao.txt`) e envie. A execução "Aplicativo Android" monta `sem-assinatura.apk`, testa em Android 14 e 16 simulados e guarda tudo nos artefatos da execução.
- **Assinar:** `apksigner sign --ks aventuras-da-lorena.jks --ks-pass file:senha.txt --out Aventuras-da-Lorena.apk sem-assinatura.apk`.
  A chave e a senha ficam FORA do repositório, que é público. É preciso usar sempre a mesma chave, senão o celular recusa a atualização.
- **Nunca mudar:** o pacote `com.aventurasdalorena.jogo`, a chave e o endereço `CASA` em `Jogo.java`. O progresso salvo depende dos três.
- **Ícone:** `icone.py` recorta a capa.
