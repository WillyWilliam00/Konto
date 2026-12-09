#!/usr/bin/env bash
# Conta righe aggiunte + rimosse nella PR, esclusi file generati.
# Oltre SOFT_LIMIT: avviso. Oltre HARD_LIMIT: errore, salvo etichetta `large-pr-ok`.
set -euo pipefail

SOFT_LIMIT=400
HARD_LIMIT=800

total=$(git diff --numstat "$BASE_SHA...$HEAD_SHA" -- . \
  ':(exclude)pnpm-lock.yaml' \
  ':(exclude,glob)**/drizzle/**' \
  ':(exclude,glob)**/migrations/**' \
  ':(exclude,glob)**/__snapshots__/**' \
  ':(exclude,glob)**/*.snap' \
  ':(exclude,glob)**/*.generated.*' \
  | awk '$1 != "-" { sum += $1 + $2 } END { print sum + 0 }')

echo "Righe modificate (esclusi file generati): $total"
echo "### Dimensione PR: $total righe (morbido $SOFT_LIMIT, duro $HARD_LIMIT)" >> "$GITHUB_STEP_SUMMARY"

if (( total > HARD_LIMIT )); then
  if grep -q '"large-pr-ok"' <<< "$LABELS"; then
    echo "::warning::PR di $total righe, oltre il limite duro di $HARD_LIMIT, accettata con l'etichetta large-pr-ok."
    exit 0
  fi
  echo "::error::PR di $total righe, oltre il limite duro di $HARD_LIMIT. Spezzala in più PR, oppure aggiungi l'etichetta large-pr-ok."
  exit 1
elif (( total > SOFT_LIMIT )); then
  echo "::warning::PR di $total righe, oltre il limite morbido di $SOFT_LIMIT. Valuta di spezzarla."
fi
