#!/usr/bin/env bash
# Instalador de LegacyForge para Claude Code, GitHub Copilot y Codex
# (macOS, Linux, WSL, Git Bash). Descarga el repositorio y ejecuta
# scripts/instalar.mjs con las mismas opciones. Requiere Node.js 18+
# instalado (no hace falta que sea el del PATH: usa el más alto).
#
# Uso rápido (sin clonar):
#   curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash -s -- --harness claude
#   curl -fsSL https://raw.githubusercontent.com/thejoemr/legacy-forge/main/install.sh | bash -s -- --scope project --project ~/src/facturacion
#
# Desde un clon:
#   ./install.sh --harness copilot,codex --scope project --project ~/src/facturacion
#
# Opciones propias de este script (el resto pasa al instalador; ver --help):
#   --ref REF       rama o etiqueta a descargar (por defecto: main, o $LF_REF)
#   --source RUTA   instala desde una copia local del repositorio

set -euo pipefail

REPO="thejoemr/legacy-forge"
REF="${LF_REF:-main}"
SOURCE=""
ARGS=()
TMP=""

die() { printf 'error: %s\n' "$*" >&2; exit 1; }
cleanup() { if [ -n "$TMP" ]; then rm -rf "$TMP"; fi; }
trap cleanup EXIT

while [ $# -gt 0 ]; do
  case "$1" in
    --ref)    REF="${2:?falta el valor de --ref}"; shift 2 ;;
    --source) SOURCE="${2:?falta el valor de --source}"; shift 2 ;;
    *)        ARGS+=("$1"); shift ;;
  esac
done

# Busca el Node más alto instalado (18 o superior) para correr el
# instalador, aunque el "node" del PATH sea otro (un .nvmrc del proyecto
# puede activar Node 8). El instalador hace después su propia búsqueda,
# más completa, para elegir el Node de los hooks.
version_num() { # "v22.11.0" -> 022011000, para comparar como número
  local v="${1#v}" a b c
  IFS=. read -r a b c <<EOF
$v
EOF
  printf '%03d%03d%03d' "${a:-0}" "${b:-0}" "${c%%[!0-9]*}"
}
find_node() {
  local best="" best_n=0 c v n m
  local IFS_OLD="$IFS"
  local cands=()
  IFS=:; for d in $PATH; do cands+=("$d/node"); done; IFS="$IFS_OLD"
  for c in \
    "${NVM_DIR:-$HOME/.nvm}"/versions/node/*/bin/node \
    "${FNM_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/fnm}"/node-versions/*/installation/bin/node \
    "$HOME/.fnm"/node-versions/*/installation/bin/node \
    "$HOME/Library/Application Support/fnm"/node-versions/*/installation/bin/node \
    "${VOLTA_HOME:-$HOME/.volta}"/tools/image/node/*/bin/node \
    "${ASDF_DATA_DIR:-$HOME/.asdf}"/installs/nodejs/*/bin/node \
    "${MISE_DATA_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/mise}"/installs/node/*/bin/node \
    "${N_PREFIX:-/usr/local}"/n/versions/node/*/bin/node \
    "${NODENV_ROOT:-$HOME/.nodenv}"/versions/*/bin/node \
    /opt/homebrew/opt/node*/bin/node /usr/local/opt/node*/bin/node \
    /usr/local/bin/node /usr/bin/node; do
    cands+=("$c")
  done
  for c in "${cands[@]}"; do
    [ -x "$c" ] && [ -f "$c" ] || continue
    case "$c" in */shims/*|*/.volta/bin/*) continue ;; esac
    v="$("$c" --version 2>/dev/null)" || continue
    case "$v" in v[0-9]*) ;; *) continue ;; esac
    m="${v#v}"; m="${m%%.*}"
    [ "$m" -ge 18 ] 2>/dev/null || continue
    n="$(version_num "$v")"
    if [ "$((10#$n))" -gt "$((10#$best_n))" ]; then best="$c"; best_n="$n"; fi
  done
  printf '%s' "$best"
}

NODE="$(find_node)"
if [ -z "$NODE" ]; then
  if command -v node >/dev/null 2>&1; then
    die "LegacyForge necesita Node.js 18 o superior y el más alto que encontré es $(node --version) (https://nodejs.org)"
  fi
  die "LegacyForge necesita Node.js 18 o superior y no encontré ninguno (https://nodejs.org)"
fi
printf 'Usando Node %s (%s)\n' "$("$NODE" --version)" "$NODE"

if [ -z "$SOURCE" ] && [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
  dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  if [ -f "$dir/scripts/instalar.mjs" ]; then SOURCE="$dir"; fi
fi

if [ -z "$SOURCE" ]; then
  TMP="$(mktemp -d)"
  url="https://codeload.github.com/$REPO/tar.gz/$REF"
  printf 'Descargando %s (%s)...\n' "$REPO" "$REF"
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$url" | tar -xz -C "$TMP"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO- "$url" | tar -xz -C "$TMP"
  else
    die "necesito curl o wget para descargar el paquete (o usa --source)"
  fi
  for d in "$TMP"/*/; do SOURCE="${d%/}"; break; done
fi

[ -f "$SOURCE/scripts/instalar.mjs" ] || die "no encuentro scripts/instalar.mjs en $SOURCE (¿la referencia $REF es anterior a 1.0?)"
"$NODE" "$SOURCE/scripts/instalar.mjs" ${ARGS[@]+"${ARGS[@]}"}
