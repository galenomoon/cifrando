#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ "$(git branch --show-current)" != "main" ]; then
  echo "Troque para a branch main antes de gerar o APK."
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "Há mudanças não commitadas. Commite (ou descarte) antes de gerar o APK."
  exit 1
fi

git fetch -q origin main
previous_run_id=$(gh run list --workflow ci.yml --branch main --limit 1 --json databaseId --jq '.[0].databaseId // 0')

if [ -n "$(git log origin/main..HEAD --oneline)" ]; then
  echo "Enviando os commits locais para o GitHub..."
  git push -q origin main
else
  echo "Nada novo para enviar. Disparando o build do código atual da main..."
  gh workflow run ci.yml --ref main
fi

echo "Esperando o GitHub iniciar o build..."
run_id=$previous_run_id
until [ "$run_id" != "$previous_run_id" ]; do
  sleep 5
  run_id=$(gh run list --workflow ci.yml --branch main --limit 1 --json databaseId --jq '.[0].databaseId')
done

echo "Build iniciado: $(gh run view "$run_id" --json url --jq .url)"
echo "Leva uns 15 minutos (testes + APK + emulador). Pode deixar rodando."
if ! gh run watch "$run_id" --exit-status --interval 30 > /dev/null; then
  echo "O build falhou. Veja os detalhes em: $(gh run view "$run_id" --json url --jq .url)"
  exit 1
fi

run_number=$(gh run view "$run_id" --json number --jq .number)
apk_folder="$HOME/Downloads"
gh release download "build-$run_number" --pattern '*.apk' --dir "$apk_folder" --clobber
apk_path="$apk_folder/cifrando-1.0.$run_number.apk"
echo "APK baixado: $apk_path"

if command -v adb > /dev/null && adb get-state > /dev/null 2>&1; then
  echo "Celular conectado, instalando..."
  adb install -r "$apk_path"
  echo "Pronto! Versão 1.0.$run_number instalada."
  exit 0
fi

echo "Para instalar, conecte o celular via USB e rode: adb install -r \"$apk_path\""
echo "Ou mande o arquivo pro celular e abra ele lá."
