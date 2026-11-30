#!/bin/zsh
# usage: chain.sh lo-a lo-b ...  (chạy tuần tự, không song song)
for b in "$@"; do /Users/hoangnguyen/workspace/shopee-link-api/docs/design/briefs/run.sh $b; done
