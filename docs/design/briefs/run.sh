#!/bin/zsh
# usage: run.sh <lo-name>   (ghép _header.md + <lo>.md, chạy Codex, ghi log vào scratchpad)
cd /Users/hoangnguyen/workspace/shopee-link-api
S=/private/tmp/claude-501/-Users-hoangnguyen-workspace-shopee-link-api/8f4079f1-b5bd-411e-adf3-c9ad0d9a1b26/scratchpad
cat docs/design/briefs/_header.md docs/design/briefs/$1.md | codex exec --skip-git-repo-check -s read-only - > $S/codex-$1.txt 2>&1
echo finished > $S/codex-$1.done
