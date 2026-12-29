#!/usr/bin/env bash
# Monta o APK sem assinatura a partir de dist/index.html. Uso: android/montar.sh saida.apk [--debug-mode]
set -euo pipefail
saida=$(realpath -m "$1"); shift
mkdir -p "$(dirname "$saida")"
cd "$(dirname "$0")"
bt=$ANDROID_HOME/build-tools/36.0.0; plataforma=$ANDROID_HOME/platforms/android-36/android.jar
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
mkdir -p "$t/assets" "$t/cls" "$t/dex" "$t/gen"
cp ../dist/index.html "$t/assets/"
. ./versao.txt
"$bt/aapt2" compile --dir res -o "$t/res.zip"
"$bt/aapt2" link -I "$plataforma" --manifest AndroidManifest.xml -A "$t/assets" --java "$t/gen" \
  --min-sdk-version 26 --target-sdk-version 36 --version-code "$CODIGO" --version-name "$NOME" "$@" -o "$t/a.apk" "$t/res.zip"
javac -encoding UTF-8 --release 11 -cp "$plataforma" -d "$t/cls" $(find java "$t/gen" -name '*.java')
"$bt/d8" --release --min-api 26 --lib "$plataforma" --output "$t/dex" $(find "$t/cls" -name '*.class')
(cd "$t/dex" && zip -q "$t/a.apk" classes.dex)
"$bt/zipalign" -f 4 "$t/a.apk" "$saida"
