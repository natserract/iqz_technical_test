#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
export PATH="$(go env GOPATH)/bin:${PATH}"

if [ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then
  # shellcheck disable=SC1091
  . "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  nvm use 22 >/dev/null 2>&1 || nvm use default >/dev/null 2>&1 || true
fi

cleanup() {
  trap - INT TERM EXIT
  kill 0 2>/dev/null || true
}
trap cleanup INT TERM EXIT

echo "Starting backend and frontend..."

(
  cd "${ROOT_DIR}/backend"
  bash ./scripts/run.sh core dev
) &

(
  cd "${ROOT_DIR}/frontend"
  if command -v pnpm >/dev/null 2>&1 && pnpm dev; then
    exit 0
  fi
  if [ -x ./node_modules/.bin/vite ]; then
    ./node_modules/.bin/vite
  else
    echo "Error: frontend dependencies are missing. Run 'pnpm install' in frontend/."
    exit 1
  fi
) &

wait
