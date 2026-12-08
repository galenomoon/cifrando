#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

keystore_folder="$HOME/.cifrando"
keystore_path="$keystore_folder/release.keystore"
key_alias="cifrando"

if [ -f "$keystore_path" ]; then
  echo "Já existe uma chave em $keystore_path. Ela é a chave fixa do app: use essa, não gere outra."
  exit 1
fi

mkdir -p "$keystore_folder"
chmod 700 "$keystore_folder"

read -r -s -p "Crie uma senha para a chave (mínimo 6 caracteres): " keystore_password
echo
read -r -s -p "Repita a senha: " keystore_password_confirmation
echo
if [ "$keystore_password" != "$keystore_password_confirmation" ]; then
  echo "As senhas não conferem. Nada foi criado."
  exit 1
fi

keytool -genkeypair -v \
  -keystore "$keystore_path" \
  -alias "$key_alias" \
  -keyalg RSA -keysize 4096 -validity 36500 \
  -storepass "$keystore_password" -keypass "$keystore_password" \
  -dname "CN=Cifrando"
chmod 600 "$keystore_path"

fingerprint=$(keytool -list -v -keystore "$keystore_path" -alias "$key_alias" -storepass "$keystore_password" \
  | awk -F': ' '/SHA256:/ {print $2}' | tr -d ':' | tr '[:upper:]' '[:lower:]')

echo "Enviando para os secrets do GitHub..."
base64 < "$keystore_path" | gh secret set ANDROID_KEYSTORE_BASE64
printf '%s' "$keystore_password" | gh secret set ANDROID_KEYSTORE_PASSWORD
printf '%s' "$key_alias" | gh secret set ANDROID_KEY_ALIAS
gh variable set ANDROID_CERT_SHA256 --body "$fingerprint"

echo
echo "Pronto. Chave em $keystore_path (impressão digital SHA-256: $fingerprint)."
echo "Guarde o arquivo e a senha no seu gerenciador de senhas: sem eles, nenhum APK novo instala por cima."
