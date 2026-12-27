#!/usr/bin/env bash
# 9-1/hub/ (관리본) → kw33mam-afk/lifeitemlab-hub (공개 GitHub Pages) 로 정적 파일을 반영한다.
# 사용법: bash publish.sh
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="${1:-kw33mam-afk/lifeitemlab-hub}"
FILES=(index.html styles.css app.js products.json favicon.svg .nojekyll robots.txt check_products.py)

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

git clone --depth 1 "https://github.com/${REPO}.git" "$TMP/hub" >/dev/null

for f in "${FILES[@]}"; do
  cp "$SRC/$f" "$TMP/hub/$f"
done

cd "$TMP/hub"
git add -A

if git diff --cached --quiet; then
  echo "변경 없음: 공개판이 이미 같습니다."
  exit 0
fi

git -c user.name="kw33mam-afk" -c user.email="kw33mam@gmail.com" \
  commit -m "content: sync hub from content-strategy-hq 9-1/hub"
git push origin main

echo "✅ 반영 완료 — 1~2분 뒤 https://kw33mam-afk.github.io/lifeitemlab-hub/ 에서 확인"
