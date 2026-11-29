#!/bin/zsh
# chờ pa2 xong rồi chạy pa1b, pa3 tuần tự
S=/private/tmp/claude-501/-Users-hoangnguyen-workspace-shopee-link-api/9b98e291-642e-4452-8961-a41bb19bcf11/scratchpad
while [ ! -f $S/codex-pa2-user.done ]; do sleep 20; done
for b in pa1b-fix pa3-home-system; do /Users/hoangnguyen/workspace/shopee-link-api/docs/design/briefs/pa-run.sh $b 5; done
echo ok > $S/chain-pa.done
