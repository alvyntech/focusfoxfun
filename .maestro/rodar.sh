#!/usr/bin/env bash
# Roda os três roteiros no emulador ou simulador que já está aberto. Apaga os dados do FocusFoxFun que houver nele.
#
#   bash .maestro/rodar.sh <android|ios> <app novo> <app anterior> <pasta do código anterior>
#
# O app é um .apk no Android e uma pasta .app no iPhone.
set -euo pipefail

sistema=$1
novo=$2
anterior=$3
codigo_anterior=$4
app=com.alvyntech.focusfoxfun
roteiros=$(cd "$(dirname "$0")" && pwd)

# Instalar por cima mantém os dados, como uma atualização da loja.
instalar() {
  if [ "$sistema" = android ]; then adb install -r "$1"; else xcrun simctl install booted "$1"; fi
}
desinstalar() {
  if [ "$sistema" = android ]; then adb uninstall "$app" || true; else xcrun simctl uninstall booted "$app"; fi
}

desinstalar
instalar "$novo"
maestro test "$roteiros/adulto-com-bebe.yaml"
maestro test "$roteiros/crianca-de-3-anos.yaml"

desinstalar
instalar "$anterior"
# A versão anterior usa os roteiros dela, porque os textos podem ter mudado.
maestro test "$codigo_anterior/.maestro/atualizacao-antes.yaml"
instalar "$novo"
maestro test "$roteiros/atualizacao-depois.yaml"
