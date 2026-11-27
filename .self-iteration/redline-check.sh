#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
N="${1:-$(bash .self-iteration/count-tests.sh)}"
BASE=$(node -p "require('./.self-iteration/baseline.json').test_count_static")
if [ "$N" -lt "$BASE" ]; then echo "REDLINE: test count $N < baseline $BASE"; exit 1; fi
echo "REDLINE OK: $N >= $BASE"
