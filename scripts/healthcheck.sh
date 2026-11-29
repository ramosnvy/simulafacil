#!/usr/bin/env bash
# Health check da aplicação publicada.
#
# Uso: scripts/healthcheck.sh <url-base> [tentativas] [intervalo-em-segundos]
#
# Verifica, nesta ordem:
#   1. a página inicial responde HTTP 200 e contém o conteúdo esperado;
#   2. o bundle JavaScript referenciado pela página está acessível;
#   3. o version.json gerado no build responde com JSON válido.
# Cada verificação é repetida até <tentativas> vezes antes de ser
# considerada uma falha. Sai com código 0 (disponível) ou 1 (indisponível).
# Quando executado no GitHub Actions, grava um resumo em $GITHUB_STEP_SUMMARY
# e as saídas status/http_code/version/response_time em $GITHUB_OUTPUT.

set -uo pipefail

BASE_URL="${1:?informe a URL base, ex.: https://usuario.github.io/simulafacil/}"
BASE_URL="${BASE_URL%/}/"
ATTEMPTS="${2:-3}"
INTERVAL="${3:-10}"
EXPECTED_TEXT="${EXPECTED_TEXT:-SimulaFácil}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

log() { printf '[%s] %s\n' "$(date -u +%H:%M:%S)" "$*"; }

# fetch <url> <arquivo>: imprime "codigo_http tempo_total"
fetch() {
  curl --silent --show-error --location --max-time 20 \
    --output "$2" --write-out '%{http_code} %{time_total}' "$1" 2>"$TMP/curl.err" || true
}

# with_retry <nome> <função>
with_retry() {
  local name="$1" fn="$2" attempt
  for attempt in $(seq 1 "$ATTEMPTS"); do
    if "$fn"; then
      log "OK   $name (tentativa $attempt/$ATTEMPTS)"
      return 0
    fi
    log "FALHA $name (tentativa $attempt/$ATTEMPTS): $LAST_ERROR"
    [ "$attempt" -lt "$ATTEMPTS" ] && sleep "$INTERVAL"
  done
  FAILED_CHECK="$name"
  return 1
}

check_page() {
  read -r HTTP_CODE RESPONSE_TIME <<<"$(fetch "$BASE_URL" "$TMP/index.html")"
  if [ "${HTTP_CODE:-000}" != "200" ]; then
    LAST_ERROR="HTTP ${HTTP_CODE:-000} $(cat "$TMP/curl.err" 2>/dev/null)"
    return 1
  fi
  if ! grep -q "$EXPECTED_TEXT" "$TMP/index.html" || ! grep -q 'id="root"' "$TMP/index.html"; then
    LAST_ERROR="conteúdo esperado ('$EXPECTED_TEXT' e #root) não encontrado"
    return 1
  fi
}

check_bundle() {
  local script code
  script="$(grep -o 'src="[^"]*\.js"' "$TMP/index.html" | head -1 | sed 's/^src="//; s/"$//; s#^\./##')"
  if [ -z "$script" ]; then
    LAST_ERROR="página não referencia nenhum bundle JavaScript"
    return 1
  fi
  read -r code _ <<<"$(fetch "${BASE_URL}${script}" "$TMP/bundle.js")"
  if [ "$code" != "200" ] || [ ! -s "$TMP/bundle.js" ]; then
    LAST_ERROR="bundle ${script} respondeu HTTP $code"
    return 1
  fi
}

check_version() {
  local code
  read -r code _ <<<"$(fetch "${BASE_URL}version.json" "$TMP/version.json")"
  if [ "$code" != "200" ]; then
    LAST_ERROR="version.json respondeu HTTP $code"
    return 1
  fi
  VERSION="$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$TMP/version.json")"
  COMMIT="$(sed -n 's/.*"commit": *"\([^"]*\)".*/\1/p' "$TMP/version.json")"
  if [ -z "$VERSION" ]; then
    LAST_ERROR="version.json sem o campo version"
    return 1
  fi
}

HTTP_CODE="000"; RESPONSE_TIME="-"; VERSION="-"; COMMIT="-"; FAILED_CHECK=""; LAST_ERROR=""
log "Verificando $BASE_URL"

STATUS="up"
with_retry "página inicial" check_page \
  && with_retry "bundle JavaScript" check_bundle \
  && with_retry "version.json" check_version \
  || STATUS="down"

if [ "$STATUS" = "up" ]; then
  log "Aplicação DISPONÍVEL — versão $VERSION (commit ${COMMIT:0:7}), HTTP $HTTP_CODE em ${RESPONSE_TIME}s"
else
  log "Aplicação INDISPONÍVEL — falhou em: $FAILED_CHECK ($LAST_ERROR)"
fi

if [ -n "${GITHUB_OUTPUT:-}" ]; then
  {
    echo "status=$STATUS"
    echo "http_code=$HTTP_CODE"
    echo "response_time=$RESPONSE_TIME"
    echo "version=$VERSION"
    echo "commit=$COMMIT"
    echo "failed_check=$FAILED_CHECK"
    echo "error=$LAST_ERROR"
  } >>"$GITHUB_OUTPUT"
fi

if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  icon=$([ "$STATUS" = "up" ] && echo "✅ Disponível" || echo "❌ Indisponível")
  {
    echo "### Health check — $icon"
    echo ""
    echo "| Item | Valor |"
    echo "|---|---|"
    echo "| URL | $BASE_URL |"
    echo "| Horário (UTC) | $(date -u '+%Y-%m-%d %H:%M:%S') |"
    echo "| HTTP | $HTTP_CODE |"
    echo "| Tempo de resposta | ${RESPONSE_TIME}s |"
    echo "| Versão publicada | $VERSION |"
    echo "| Commit | ${COMMIT:0:7} |"
    [ "$STATUS" = "down" ] && echo "| Falha | $FAILED_CHECK — $LAST_ERROR |"
  } >>"$GITHUB_STEP_SUMMARY"
fi

[ "$STATUS" = "up" ]
