#!/bin/zsh
# usage: run2.sh <lo-name> [max_resume=4]   Chạy Codex; nếu chưa thấy LÔ_XONG_100% thì resume --last tối đa N lần.
cd /Users/hoangnguyen/workspace/shopee-link-api
S=/private/tmp/claude-501/-Users-hoangnguyen-workspace-shopee-link-api/8f4079f1-b5bd-411e-adf3-c9ad0d9a1b26/scratchpad
N=${2:-4}; L=$S/codex-$1.txt
cat docs/design/briefs/_header.md docs/design/briefs/$1.md | codex exec --skip-git-repo-check -s read-only - > $L 2>&1
i=0
while ! tail -c 600 $L | grep -q "LÔ_XONG_100%" && [ $i -lt $N ]; do
  i=$((i+1)); echo "\n=== RESUME $i ===" >> $L
  codex exec resume --last -c 'sandbox_mode="read-only"' "Tiếp tục đúng brief ban đầu: kiểm kê lại trang rồi làm TIẾP phần chưa xong, không làm lại phần đã xong. Chỉ kết thúc khi 100% xong và in LÔ_XONG_100% ở câu cuối." >> $L 2>&1
done
echo "resumes=$i" > $S/codex-$1.done
