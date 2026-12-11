#!/usr/bin/env bash
set -euo pipefail
curl -sf http://127.0.0.1:4110/api/finance/health | head -c 300
echo ""
