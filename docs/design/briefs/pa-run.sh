#!/bin/zsh
# usage: pa-run.sh <lo> [max_resume=5]  Chạy Codex designer cho lô vá audit; resume nếu chưa thấy LÔ_XONG_100%
cd /Users/hoangnguyen/workspace/shopee-link-api
S=/private/tmp/claude-501/-Users-hoangnguyen-workspace-shopee-link-api/9b98e291-642e-4452-8961-a41bb19bcf11/scratchpad
N=${2:-5}; L=$S/codex-$1.txt
cat docs/design/briefs/_header.md docs/design/briefs/patch-common.md docs/design/briefs/$1.md | codex exec --skip-git-repo-check -s read-only - > $L 2>&1
i=0
while ! tail -c 600 $L | grep -q "LÔ_XONG_100%" && [ $i -lt $N ]; do
  i=$((i+1)); echo "\n=== RESUME $i ===" >> $L
  codex exec resume --last -c 'sandbox_mode="read-only"' "Tiếp tục đúng brief ban đầu: kiểm kê lại trang rồi làm TIẾP phần chưa xong, không làm lại phần đã xong. Chỉ kết thúc khi 100% xong, đã chụp ảnh SAU KHI SỬA, và in LÔ_XONG_100% ở câu cuối." >> $L 2>&1
done
echo "resumes=$i" > $S/codex-$1.done
