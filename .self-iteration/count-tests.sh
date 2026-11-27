#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
grep -rhoE '\b(it|test)\(' tests --include='*.test.ts' | wc -l
