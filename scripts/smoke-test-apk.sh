#!/usr/bin/env bash
set -euo pipefail

apk_path="$1"
package="com.guilhermegaleno.cifrando"
startup_wait_seconds="${STARTUP_WAIT_SECONDS:-25}"

adb install -r "$apk_path"
adb logcat -c
adb shell am start -W -n "$package/.MainActivity"
echo "Esperando ${startup_wait_seconds}s com o app aberto..."
sleep "$startup_wait_seconds"

crash_log=$(adb logcat -d -b crash)
if echo "$crash_log" | grep -q "Process: $package"; then
  echo "O app crashou ao abrir:"
  echo "$crash_log"
  exit 1
fi
if [ -n "$crash_log" ]; then
  echo "Outro app do emulador crashou; o Cifrando não. Ignorando:"
  echo "$crash_log" | grep "Process:" || true
fi

if ! adb shell pidof "$package" > /dev/null; then
  echo "O app não está mais rodando depois de abrir."
  adb logcat -d | tail -200
  exit 1
fi

web_errors=$(adb logcat -d -s Capacitor/Console:E chromium:E | grep -i "uncaught" || true)
if [ -n "$web_errors" ]; then
  echo "O app abriu, mas a página teve erros de JavaScript:"
  echo "$web_errors"
  exit 1
fi

echo "O app abriu e continua rodando, sem erros."
