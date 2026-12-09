#!/usr/bin/env bash
# Counts lines added + removed in the PR, excluding generated files.
# Over SOFT_LIMIT: warning. Over HARD_LIMIT: error, unless the PR has the `large-pr-ok` label.
set -euo pipefail

SOFT_LIMIT=400
HARD_LIMIT=800

total=$(git diff --numstat "$BASE_SHA...$HEAD_SHA" -- . \
  ':(exclude)pnpm-lock.yaml' \
  ':(exclude)CHANGELOG.md' \
  ':(exclude,glob)**/drizzle/**' \
  ':(exclude,glob)**/migrations/**' \
  ':(exclude,glob)**/__snapshots__/**' \
  ':(exclude,glob)**/*.snap' \
  ':(exclude,glob)**/*.generated.*' \
  | awk '$1 != "-" { sum += $1 + $2 } END { print sum + 0 }')

echo "Changed lines (excluding generated files): $total"
echo "### PR size: $total lines (soft limit $SOFT_LIMIT, hard limit $HARD_LIMIT)" >> "$GITHUB_STEP_SUMMARY"

if (( total > HARD_LIMIT )); then
  if grep -q '"large-pr-ok"' <<< "$LABELS"; then
    echo "::warning::PR has $total lines, over the hard limit of $HARD_LIMIT, accepted with the large-pr-ok label."
    exit 0
  fi
  echo "::error::PR has $total lines, over the hard limit of $HARD_LIMIT. Split it into smaller PRs, or add the large-pr-ok label."
  exit 1
elif (( total > SOFT_LIMIT )); then
  echo "::warning::PR has $total lines, over the soft limit of $SOFT_LIMIT. Consider splitting it."
fi
