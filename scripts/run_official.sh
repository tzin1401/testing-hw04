#!/bin/bash
# Chạy official 9 lượt (3 feature x 3 browser), sinh HTML report + JSON thật.
# Chỉ sinh viên chạy script này; agent không được tạo/sửa reports/.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

FEATURES=(A-FR02 B-FR07 C-FR14)
BROWSERS=(chromium firefox webkit)
SUMMARY="$ROOT/logs/official-summary.txt"
mkdir -p reports evidence/failures logs
: > "$SUMMARY"

runs=0
for FEATURE in "${FEATURES[@]}"; do
  for BROWSER in "${BROWSERS[@]}"; do
    OUT="reports/$FEATURE/$BROWSER"
    rm -rf "$OUT"
    mkdir -p "$OUT"

    echo "=== [$((runs + 1))/9] $FEATURE / $BROWSER ==="
    SPEC=$(ls "tests/23120190_${FEATURE}-"*.spec.ts 2>/dev/null | head -1)
    if [ -z "$SPEC" ]; then
      echo "LỖI: không tìm thấy spec cho $FEATURE" >&2
      exit 1
    fi
    PLAYWRIGHT_HTML_REPORT="$OUT" \
    PLAYWRIGHT_HTML_TITLE="HW04 – Run by: 23120190" \
    PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/results.json" \
    PLAYWRIGHT_HTML_OPEN=never \
      npx playwright test "$SPEC" \
        --project="$BROWSER" --reporter=html,json

    if [ ! -f "$OUT/index.html" ]; then
      echo "LỖI: thiếu HTML report $OUT/index.html" >&2
      exit 1
    fi
    if [ ! -f "$OUT/results.json" ]; then
      echo "LỖI: thiếu JSON $OUT/results.json" >&2
      exit 1
    fi

    mkdir -p "evidence/failures/$FEATURE/$BROWSER"
    # Mỗi test fail giữ một thư mục riêng để không ghi đè ảnh cùng tên.
    while IFS= read -r -d '' shot; do
      dest="evidence/failures/$FEATURE/$BROWSER/$(basename "$(dirname "$shot")")"
      mkdir -p "$dest"
      cp "$shot" "$dest/"
    done < <(find test-results -name 'test-failed-*.png' -print0 2>/dev/null)

    STATS=$(node -e '
      const fs = require("fs");
      const d = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const s = d.stats;
      console.log(`pass=${s.expected} fail=${s.unexpected} flaky=${s.flaky} skip=${s.skipped}`);
    ' "$OUT/results.json")
    echo "$FEATURE $BROWSER $STATS" | tee -a "$SUMMARY"
    runs=$((runs + 1))
  done
done

echo
echo "Đã chạy $runs/9 lượt. Tổng kết:"
cat "$SUMMARY"
echo "Mở report: reports/<feature>/<browser>/index.html"
