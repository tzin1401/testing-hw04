# HW04 – Execute: Prompt chạy, tổng hợp và bug report

> **Người gửi:** sinh viên 23120190
> **Người nhận:** Manager + worker
> **Phạm vi:** P5–P6 trong `PLAN_HW04.md`:
>
> | Feature | Spec | HTML report |
> |---|---|---|
> | A-FR02 | `tests/23120190_A-FR02-login.spec.ts` | `reports/A-FR02/<browser>/index.html` |
> | B-FR07 | `tests/23120190_B-FR07-cart.spec.ts` | `reports/B-FR07/<browser>/index.html` |
> | C-FR14 | `tests/23120190_C-FR14-category.spec.ts` | `reports/C-FR14/<browser>/index.html` |
>
> Report/AI audit/video là bước sau.

---

## PHẦN A – Chỉ dẫn cho Manager

1. **Mỗi bước là đúng một lần giao việc**, không gộp.
2. **Ghép Phần B vào đầu mọi prompt** gửi worker.
3. **Thứ tự:** X0 → (3 feature song song X1 → X2) → 🧑 chạy official → X4 → X5 → 🧑 tạo Issue → X7.
4. **Chỉ một agent ghi `report/AI_LOG.md` tại một thời điểm.**
5. **Agent không được tạo HTML report.** Chỉ chạy `--reporter=line` để debug.
6. **Không commit trong X1–X2.** Sau khi người dùng chạy official mới commit report + spec fix.
7. **Commit message không ghi tên AI.**
8. **Không push, không tạo Issue.**
9. **Dừng ở bước 🧑.** Người dùng tự chạy `scripts/run_official.sh`, tự chụp ảnh, tự tạo Issue.
10. **Sau mỗi bước, Manager kiểm tra "Xong khi"**, không đạt thì giao prompt sửa.

### Vì sao agent không được tạo HTML report

Đề (Mục 11 – Anti-AI-Cheat) yêu cầu HTML report có "Run by: 23120190" + timestamp ISO, do sinh viên thật chạy. Vì vậy:

- Agent **được** chạy Playwright với `--reporter=line` để gỡ lỗi script.
- Agent **không** được dùng `--reporter=html`, không ghi `reports/`, không sửa report sau khi sinh viên chạy.
- Report chính thức chỉ sinh từ `scripts/run_official.sh` do sinh viên chạy.

### Vì sao expected không được sửa theo SUT

Test fail là ứng viên bug. Nếu agent thấy fail rồi sửa expected cho khớp SUT, suite mất giá trị. Agent chỉ được sửa **lỗi kỹ thuật của script** (selector, wait, import, data parse), không sửa expected/status/message.

| Bước | Agent | Việc | Phụ thuộc |
|---|---|---|---|
| X0 | task | Hạ tầng Playwright, config, fixture Run by, script official | G6 |
| A-X1 | task | Debug A-FR02 trên Chromium | X0 |
| B-X1 | task | Debug B-FR07 trên Chromium | X0 ‖ |
| C-X1 | task | Debug C-FR14 trên Chromium | X0 ‖ |
| A-X2 | reviewer | Triage fail A-FR02 | A-X1 |
| B-X2 | reviewer | Triage fail B-FR07 | B-X1 |
| C-X2 | reviewer | Triage fail C-FR14 | C-X1 |
| 🧑 | NGƯỜI DÙNG | Chạy official 9 report, chụp ảnh | 3 × X2 |
| X4 | task | Tổng hợp kết quả thật từ JSON | 🧑 |
| X5 | task | Draft bug report + issue body | X4 |
| 🧑 | NGƯỜI DÙNG | Tạo GitHub Issues, upload screenshot | X5 |
| X7 | reviewer | Audit report + bug report | 🧑 |

---

## PHẦN B – Bối cảnh chung (ghép vào đầu MỌI prompt)

```text
BỐI CẢNH CHUNG – HW04 Automation Testing, bước Execute (đọc kỹ trước khi làm)
- Thư mục làm việc: /home/zinn/zinn/testing/hw04. Quy tắc: agent.md (BẮT BUỘC đọc và tuân theo). Kế hoạch: PLAN_HW04.md.
- Repo: https://github.com/tzin1401/testing-hw04. KHÔNG push, KHÔNG tạo issue, KHÔNG commit (Manager tự commit).
- Sinh viên: 23120190. HTML report chính thức phải có "Run by: 23120190" + timestamp ISO.
- SUT: eshop-sut/ (backend :3000, web :5173, admin :5174). Reset bằng scripts/reset_sut.sh. Seed: admin@eshop.com / Admin123!, test@eshop.com / Test1234!.
- Stack: Playwright + TypeScript, 3 project chromium/firefox/webkit. Data: data/*.cases.json.
- Agent chỉ chạy Playwright với --reporter=line. KHÔNG dùng --reporter=html, KHÔNG ghi/sửa reports/, KHÔNG tạo report chính thức.
- Không sửa expected/status/message cho khớp SUT. Chỉ sửa lỗi kỹ thuật của script.
- Không sửa code SUT, không xóa dữ liệu seed, không dùng chung token/context giữa test.
- Quy tắc AI log: prompt có cụm "ghi vào log" thì sau khi xong PHẢI append một entry vào report/AI_LOG.md theo đúng định dạng trong agent.md mục 1. AI tool = tên agent + model của chính bạn. Giờ lấy bằng `date "+%Y-%m-%d %H:%M"`. Prompt ghi NGUYÊN VĂN (bỏ cụm "ghi vào log"). Human review để trống.
- Cấm: bịa kết quả, bịa screenshot, sửa report, sửa test của feature khác.
- Cuối mỗi lần: báo file đã tạo/sửa, số liệu thật, bằng chứng "Xong khi".
```

---

## PHẦN C – Prompt từng bước

### X0 – task – Hạ tầng Playwright và script official

```text
Ghi vào log. Execute – X0: tạo hạ tầng chạy chính thức.
Tạo/sửa:
1. playwright.config.ts:
   - testDir: ./tests; timeout 60s; expect timeout 10s.
   - 3 projects: chromium, firefox, webkit (devices Desktop Chrome/Firefox/Safari).
   - metadata: { 'Run by': '23120190' }.
   - screenshot: 'only-on-failure'; trace: 'retain-on-failure'; video: 'off'.
   - reporter mặc định line; không cấu hình html mặc định.
2. fixtures/runInfo.ts: fixture tự động thêm annotation cho mọi test:
   - type: 'Run by', description: '23120190'
   - type: 'Run at', description: new Date().toISOString()
   Đảm bảo annotation hiện trong HTML report.
3. scripts/reset_sut.sh: kill server cũ đúng cách, seed lại DB, start backend/web/admin, chờ port sẵn sàng; idempotent.
4. scripts/run_official.sh: loop FEATURES=(A-FR02 B-FR07 C-FR14), BROWSERS=(chromium firefox webkit); mỗi lượt:
   PLAYWRIGHT_HTML_REPORT="reports/$FEATURE/$BROWSER" \
   PLAYWRIGHT_JSON_OUTPUT_NAME="reports/$FEATURE/$BROWSER/results.json" \
   npx playwright test "tests/23120190_${FEATURE}-*.spec.ts" --project="$BROWSER" --reporter=html,json
   Sau mỗi lượt copy screenshot fail từ test-results/ sang evidence/failures/$FEATURE/$BROWSER/ nếu có.
   Script phải dừng nếu thiếu report hoặc JSON; in tổng kết 9 lượt.
5. .gitignore: node_modules, test-results, playwright-report, eshop-sut, *.zip, .env.
6. README skeleton: cách chạy, cấu trúc, link report (điền sau).
Kiểm tra: bash -n scripts/*.sh; npx playwright test --list.
KHÔNG chạy official, KHÔNG tạo reports/.
Xong khi: config hợp lệ, --list thấy đủ 3 spec, script official đúng 9 lượt, fixture Run by có annotation.
```

Commit: `chore: add playwright config and official run script`

---

### A-X1 / B-X1 / C-X1 – task – Debug trên Chromium

Dùng chung mẫu, thay `<FEATURE>`, `<FILE>`:

```text
Ghi vào log. Execute – <FEATURE> X1: chạy debug trên Chromium để tìm lỗi kỹ thuật.
1. scripts/reset_sut.sh.
2. npx playwright test <FILE> --project=chromium --reporter=line.
3. Với mỗi test fail:
   - Nếu lỗi kỹ thuật (selector không tìm thấy, timeout, data parse, login helper): sửa script.
   - Nếu assertion fail vì SUT khác expected: KHÔNG sửa expected, ghi nhận.
   - Nếu test crash vì setup: ghi rõ, không skip.
4. Chạy lại đến khi tất cả test thực thi được (pass hoặc fail assertion rõ ràng).
5. Ghi docs/execution/<FEATURE>-debug.md: bảng test ID | trạng thái | lỗi | nguyên nhân nghi ngờ | đã sửa gì.
Không tạo HTML report, không dùng --reporter=html.
Xong khi: toàn bộ test chạy hết, không còn lỗi cú pháp/setup; debug log đầy đủ.
```

Commit: `test(<FEATURE>): stabilize debug run on chromium`

---

### A-X2 / B-X2 / C-X2 – reviewer – Triage fail

Dùng chung mẫu:

```text
Ghi vào log. Execute – <FEATURE> X2: triage các fail sau debug.
Đọc docs/test-design/<FEATURE>.md, docs/review/<FEATURE>.md, docs/execution/<FEATURE>-debug.md, spec, data, SRS.
Với mỗi test fail, phân loại:
- GENUINE_BUG: expected đúng SRS, actual sai, tái hiện được.
- EXPECTED_AMBIGUOUS: SRS không nói rõ; không kết luận bug.
- TEST_BUG: selector/wait/data/setup sai; cần sửa script.
- ENV_FLAKY: server chưa lên, DB bẩn, browser dependency.
Bảng: ID | phân loại | expected (nguồn SRS) | actual | bằng chứng | độ tin cậy | hành động.
Không sửa code, không tạo Issue, không kết luận severity cuối cùng.
Output docs/execution/<FEATURE>-triage.md.
Xong khi: mọi fail có phân loại; GENUINE_BUG có expected trích SRS + actual; TEST_BUG có cách sửa.
```

Commit: `docs(execution): triage <FEATURE> failures`

---

### 🧑 NGƯỜI DÙNG – Chạy official 9 report

Manager dừng và gửi đúng tin nhắn:

```text
Script đã sẵn sàng. Bạn cần tự làm (đề cấm AI làm thay):
1. scripts/reset_sut.sh
2. ./scripts/run_official.sh
   → sinh 9 report tại reports/<feature>/<browser>/index.html + results.json.
3. Mở ít nhất 3 report (mỗi feature 1 browser), kiểm tra:
   - Có "Run by: 23120190".
   - Có timestamp ISO.
   - Có test results thật.
4. Chụp màn hình report + lỗi tiêu biểu vào evidence/.
5. Chạy `whoami` và `hostname`, chụp màn hình hoặc quay cho video.
6. Không sửa file trong reports/.
Xong thì báo Manager để làm X4.
```

---

### X4 – task – Tổng hợp kết quả thật

```text
Ghi vào log. Execute – X4: tổng hợp kết quả official từ reports/.
1. Kiểm tra đủ 9 cặp index.html + results.json. Thiếu thì dừng, báo người dùng.
2. Đọc từng results.json (Playwright JSON reporter). Ghi docs/execution/summary.md:
   - Bảng 9 dòng: feature | browser | tests | passed | failed | skipped | duration | report path.
   - Tổng theo feature và toàn suite.
   - Danh sách fail: test ID | title | expected (từ test design) | actual/error | screenshot path.
3. Đối chiếu với docs/execution/<FEATURE>-triage.md; cập nhật phân loại nếu cần.
4. KHÔNG sửa report, KHÔNG chạy lại test, KHÔNG bịa số.
Xong khi: bảng đủ 9 dòng, số liệu khớp JSON, danh sách fail đầy đủ.
```

Commit: `docs(execution): summarize official multi-browser results`

---

### X5 – task – Draft bug report và GitHub issue

```text
Ghi vào log. Execute – X5: viết bug report từ các GENUINE_BUG đã xác nhận.
Đọc docs/execution/summary.md, các file triage, report HTML, evidence.
Tạo report/bug-report.md:
1. Bảng tổng: Bug ID | Feature | Requirement | Severity đề xuất | GitHub Issue | Trạng thái.
2. Mỗi bug:
   - Title [BUG][Module] ...
   - Requirement + test case ID.
   - Environment: OS, browser, SUT commit, report path, timestamp.
   - Preconditions + steps to reproduce.
   - Expected (trích SRS) / Actual.
   - Screenshot path trong evidence/bugs/<bug-id>/.
   - Severity/priority đề xuất + lý do.
   - GitHub issue body Markdown, sẵn sàng copy.
Chỉ dùng bug có fail assertion + screenshot + tái hiện. Không bịa, không gộp bug khác nguyên nhân nếu chưa chắc.
Không tạo Issue trên GitHub.
Xong khi: mọi bug có body + screenshot; bảng khớp summary; không có bug "trên giấy".
```

Commit: `docs(bug): add bug report and issue drafts`

---

### 🧑 NGƯỜI DÙNG – Tạo GitHub Issues

Manager dừng và gửi:

```text
Đã có draft bug report. Bạn tự:
1. Mở GitHub repo → Issues → New issue.
2. Copy body từ report/bug-report.md.
3. Upload screenshot trong evidence/bugs/<bug-id>/ lên issue.
4. Gắn label (type: bug, severity, priority, module) nếu có.
5. Dán URL issue vào bảng trong report/bug-report.md.
6. Không sửa nội dung bug cho khớp issue; nếu issue tạo xong mới phát hiện sai, ghi chú.
Xong thì báo Manager để audit.
```

---

### X7 – reviewer – Audit execution và bug report

```text
Ghi vào log. Execute – X7: audit lần cuối trước khi viết report.
Kiểm tra:
1. Đủ 9 HTML report; mỗi report có "Run by: 23120190" + timestamp ISO.
2. results.json khớp summary; không có số liệu bịa.
3. Bug report: mỗi bug có requirement, expected SRS, actual, screenshot, issue link.
4. Screenshot tồn tại đúng path; không dùng ảnh AI.
5. Không có file reports/ bị sửa sau khi chạy.
6. Không có test bị skip mà không giải thích.
Output docs/review/execution-checklist.md: bảng mục | PASS/FAIL | bằng chứng | việc cần làm.
Xong khi: mọi mục PASS hoặc có việc cần làm rõ; kết luận SẴN SÀNG VIẾT REPORT.
```

Commit: `docs(review): audit execution and bug evidence`

---

## Ghi chú về Bug report

- Chỉ bug do **fail assertion** mới vào report; lỗi setup/test bug không tính.
- Nếu SUT không có bug nào: ghi "Không phát hiện bug mới trong phạm vi 3 feature" + giải thích coverage; vẫn phải có phần bug report.
- Screenshot phải là ảnh chụp thật từ report/test-results, không chỉnh sửa.
- GitHub Issue phải có screenshot; nếu không, điểm bug report có thể không được tính.
- Không đóng Issue; để OPEN cho TA kiểm tra.
