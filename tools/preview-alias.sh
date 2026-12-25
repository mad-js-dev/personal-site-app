#!/usr/bin/env bash
# re-points the stable preview alias at the newest branch deployment
set -e
cd "$(dirname "$0")/.."
source .env
uid=$(curl -s -H "Authorization: Bearer $VERCEL_TOKEN" \
  "https://api.vercel.com/v6/deployments?limit=1&projectId=prj_tWtMD0mD5uzHSgeZhV306g9LD834" \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['deployments'][0]['uid'])")
curl -s -X POST \
  -H "Authorization: Bearer $VERCEL_TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.vercel.com/v2/deployments/$uid/aliases?teamId=team_yZyFjiO6C8omQhEtCDwlvuAQ" \
  -d '{"alias": "brais-home-preview.vercel.app"}' > /dev/null
echo "alias: https://brais-home-preview.vercel.app"
