#!/bin/bash
# 포스터 글자를 다시 얼림 (글·글자 크기·위치 CSS를 바꾼 뒤 한 번 돌리기)
# 필요: 테스트 폴더 H (fonts/Pretendard-*.woff2 들어 있음, 거기서 python3 -m http.server 8705 실행 중), playwright
set -e
H=${H:-/tmp/claude-0/s/081041107617/scratchpad/harness}
cd "$(dirname "$0")"
FREEZE=0 python3 gen2.py >/dev/null
sed 's#<s_t3>##;s#</s_t3>##' ../../dearinfo_page.html > "$H/freeze_page.html"
cp freeze_text.js "$H/"
(cd "$H" && node freeze_text.js freeze_page.html "$OLDPWD/text_layout.json")
python3 gen2.py >/dev/null
echo "얼림 끝: text_layout.json"
