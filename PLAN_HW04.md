# Kế hoạch hoàn thành HW04 – Automation Testing

Sinh viên: **Nguyễn Lê Thế Vinh – 23120190**
SUT: [ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)
Repo bài làm: `https://github.com/tzin1401/testing-hw04` (public)
Đề: `2026.HW04.Automation Testing_En.pdf`

---

## 1. Mục tiêu và đầu ra

| Yêu cầu | Đầu ra |
|---|---|
| 3 feature web, mỗi feature ≥12 TC automated | `tests/*.spec.ts` + `data/*.cases.json` + `docs/test-design/*.md` |
| Data-driven, ≥3 assertion pattern | Data JSON riêng; bảng assertion pattern trong README/report |
| 3 browser, 9 lượt chạy | `reports/<feature>/<browser>/index.html` (9 report) |
| Report có "Run by: 23120190" + ISO timestamp | Metadata + annotation trong mọi HTML report |
| Bug report + GitHub Issues + screenshot | `report/bug-report.md`, `evidence/bugs/<id>/`, Issues trên GitHub |
| AI Audit + AI Critique | `report/AI_LOG.md`, `report/AI_AUDIT_REPORT.md`, `report/AI_CRITIQUE.md` |
| Git ≥8 commit đụng spec | `report/git-commit-log.txt` |
| Video demo ≥5 phút + skill demo | 2 link YouTube unlisted (hoặc 1 video dài nếu đủ) |
| Đóng gói | `23120190_HW04_AI_Automation_<điểm>.zip` |

**Phạm vi feature (đúng HW02):**

| Mã | Feature | Pool | Nguồn SRS |
|---|---|---|---|
| A-FR02 | Đăng nhập và khóa tài khoản (Web) | A | FR-02, FR-22, FR-24, SEC computer |
| B-FR07 | Giỏ hàng (Web) | B | FR-07, FR-06, FR-23, FR-24 |
| C-FR14 | Quản lý danh mục (Admin) | C | FR-14, FR-12, FR-22, SEC-04 |

> Pool D (mobile) không dùng. Không cần chia code eShop; giữ nguyên SUT.

### Đối chiếu nhanh với đề

| Yêu cầu đề | Kế hoạch đáp ứng |
|---|---|
| 3 feature web, mỗi pool A/B/C một feature, đúng HW02 | A-FR02, B-FR07, C-FR14 |
| Mỗi feature ≥12 TC chuyển thành automation | P1 + P3, siết ≥12 case **automated** |
| Data-driven, data trong `.csv`/`.json` | `data/*.cases.json` |
| ≥3 assertion pattern | P3 + G6 checklist |
| 3 browser, ≥9 lượt, mỗi lượt HTML report | P5, `scripts/run_official.sh` |
| Report có "Run by: 23120190" + ISO timestamp | metadata + fixture annotation |
| Human review, nêu AI sai/thiếu và vì sao | P4 + `docs/review/*` + R0 mục 5 |
| Bug report + GitHub Issues + screenshot | P6 + X5/X6 |
| Video ≥5 phút, tiếng Việt, whoami/hostname | P8 + R5 + R6 |
| AI Audit + AI Critique 200–300 từ | P7 + R1 + R2 |
| ≥8 commit đụng `.spec.ts` | Mục 6, 10 commit dự kiến |
| README self-assessment + test summary | R3 |
| Zip đúng tên, đủ tài liệu | R6 + R7 |

---

## 2. Cấu trúc repo

```text
hw04/
├── agent.md
├── PLAN_HW04.md
├── PROMPTS_GENERATE.md
├── PROMPTS_EXECUTE.md
├── PROMPTS_REPORT.md
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── tests/
│   ├── 23120190_A-FR02-login.spec.ts
│   ├── 23120190_B-FR07-cart.spec.ts
│   └── 23120190_C-FR14-category.spec.ts
├── pages/
│   ├── LoginPage.ts
│   ├── CartPage.ts
│   └── AdminCategoryPage.ts
├── fixtures/
│   └── runInfo.ts
├── data/
│   ├── A-FR02.cases.json
│   ├── B-FR07.cases.json
│   └── C-FR14.cases.json
├── scripts/
│   ├── reset_sut.sh
│   ├── run_official.sh
│   └── build_pdf.sh
├── docs/
│   ├── recon.md
│   ├── test-design/
│   ├── review/
│   └── execution/
├── reports/
│   ├── A-FR02/chromium/index.html
│   ├── A-FR02/firefox/index.html
│   ├── A-FR02/webkit/index.html
│   └── ... (đủ 9)
├── evidence/
│   └── bugs/<bug-id>/*.png
├── skill/
│   └── playwright-data-driven/SKILL.md
├── skill_runs/
│   └── A-FR02/run_log.md
├── report/
│   ├── MAIN_REPORT.md / .pdf
│   ├── AI_LOG.md
│   ├── AI_AUDIT_REPORT.md / .pdf
│   ├── AI_CRITIQUE.md / .pdf
│   ├── bug-report.md
│   └── git-commit-log.txt
├── README.md
└── 23120190_HW04_AI_Automation_<điểm>.zip
```

`eshop-sut/` để local, **không commit** vào repo bài làm (hoặc thêm `.gitignore`). README ghi commit hash SUT đã dùng.

---

## 3. Vai trò và nguyên tắc

| Vai trò | Việc |
|---|---|
| **Manager** | Điều phối prompt, kiểm tra "Xong khi", commit, không tự sửa expected |
| **scout** | Khảo sát SUT, selector, route, dữ liệu seed; không sinh test |
| **task** | Thiết kế TC, data, script, fix theo review |
| **reviewer** | Audit độc lập: coverage, selector, assertion, flakiness, AI gaps |
| **NGƯỜI DÙNG** | Review, chạy official, chụp ảnh, tạo Issue, quay video, điền Human review |

**Nguyên tắc bất biến:**

1. Expected lấy từ SRS, không lấy từ code/hành vi thực tế.
2. Agent chỉ chạy `--reporter=line`; **không** ghi `reports/`.
3. HTML report chính thức do sinh viên chạy `scripts/run_official.sh`.
4. Không sửa SUT, không xóa dữ liệu seed.
5. Mỗi test độc lập, dữ liệu riêng, context mới.
6. Prompt có `ghi vào log` mới ghi `report/AI_LOG.md`; prompt không có trigger nhưng có dùng AI thì tự bổ sung entry.
7. Không commit/push/tạo Issue thay sinh viên.
8. Commit message không nhắc AI.

---

## 4. Pipeline tổng quát

| Phase | Agent | Việc | Output | Commit |
|---|---|---|---|---|
| P0 | scout | Setup SUT + khảo sát selector/route | `docs/recon.md` | docs (không tính) |
| P1 | task ×3 | Thiết kế ≥12 TC automated/feature | `docs/test-design/*.md` | docs (không tính) |
| P2 | task | Tạo data JSON | `data/*.cases.json` | gộp vào commit spec |
| P3 | task ×3 | Sinh spec + page object | `tests/*.spec.ts`, `pages/*.ts` | 3 commit (tính) |
| P4 | reviewer + task ×3 | Review, fix selector/assertion/wait | `docs/review/*.md`, spec sửa | 3 commit (tính) |
| P5 | NGƯỜI DÙNG | Chạy official 9 report | `reports/**/index.html` | 1 commit report (không tính) |
| P6 | task + NGƯỜI DÙNG | Triage bug, viết bug report, tạo Issue | `report/bug-report.md`, `evidence/bugs` | docs (không tính) |
| P7 | task | Main report, AI audit, AI critique | `report/*` | docs (không tính) |
| P8 | task + NGƯỜI DÙNG | Skill + 2 video | `skill/`, `skill_runs/`, YouTube | skill commit |
| P9 | Manager | Commit log, PDF, zip, checklist | file nộp | — |

---

## 5. Chi tiết từng phase

### P0 – Setup và khảo sát (0.5h)

- Cài Node ≥18, `npm install` cho backend/web/admin.
- `node database.js` seed DB; chạy backend `:3000`, web `:5173`, admin `:5174`.
- Kiểm tra commit SUT, ghi hash vào `docs/recon.md`.
- Khảo sát từng feature: route, màn hình, input/button/table, selector ổn định (role/label/text/placeholder), điều kiện đăng nhập, dữ liệu seed.
- Chụp screenshot recon (không dùng làm evidence chính thức).
- Cài Playwright + 3 browser: `npx playwright install --with-deps chromium firefox webkit`.
- Tạo repo public, remote `origin`, `.gitignore` (`node_modules`, `test-results`, `playwright-report`, `eshop-sut`, `*.zip`).

**Xong khi:** SUT chạy được; `docs/recon.md` có baseline + selector; Playwright `--list` chạy được.

### P1 – Thiết kế test case (1.5h)

Với mỗi feature, tạo `docs/test-design/<feature>.md` gồm:

1. Bảng requirement ID trích SRS (FR-xx) + expected.
2. ≥12 TC **automated** (khuyến nghị 14 để dự phòng), chia positive/negative/edge. Case không automate được phải ghi rõ và **bổ sung case automate được khác** để vẫn đủ 12.
3. Cột: ID, loại, requirement, mục đích, precondition, data, steps, expected UI, assertion pattern dự kiến, automatable?
4. Bảng data-driven (cột sẽ đưa vào JSON).
5. Ghi chú AI: chỗ SRS mơ hồ, case không tự động hóa được.

**Checklist coverage tối thiểu:**

**A-FR02 – Login/lockout:**

- [ ] Đăng nhập đúng → chuyển trang, hiện trạng thái đã đăng nhập
- [ ] Sai mật khẩu lần 1 → lỗi, chưa khóa
- [ ] Sai mật khẩu lần 2 → lỗi, chưa khóa
- [ ] Sai lần 3 → khóa 30 giây
- [ ] Đúng trong lúc khóa → vẫn bị từ chối
- [ ] Sau >30 giây → đăng nhập đúng thành công
- [ ] Email sai format → chặn/không gửi request (FR-02 yêu cầu `type=email`)
- [ ] Email rỗng → validation
- [ ] Password rỗng → validation
- [ ] Email không tồn tại → lỗi chung, không lộ tài khoản
- [ ] Thông báo khóa không lộ chi tiết nguyên nhân
- [ ] Password field không hiển thị plaintext (FR-22)
- [ ] Lockout counter tăng đúng 1/lần (theo SRS)
- [ ] Sau khóa hết, counter reset hoặc cho phép đăng nhập (theo SRS)

**B-FR07 – Cart:**

- [ ] Giỏ rỗng → thông báo + hình minh họa
- [ ] Thêm 1 sản phẩm → hiện trong giỏ, đúng giá/số lượng
- [ ] Thêm cùng sản phẩm lần 2 → tăng quantity, không tạo dòng mới
- [ ] Nút `+` tăng quantity
- [ ] Nút `-` giảm quantity
- [ ] Quantity tối thiểu 1 (không âm/0)
- [ ] Xóa sản phẩm → có dialog xác nhận
- [ ] Hủy dialog → sản phẩm còn
- [ ] Tổng tiền = giá × quantity
- [ ] Nhãn đúng "Tổng cộng" (không phải "Tổng tạm tính")
- [ ] Nút "Tiếp tục mua sắm" quay về trang chủ
- [ ] Badge số lượng trên navbar
- [ ] Thành tiền từng dòng đúng
- [ ] Quantity 0/âm/số thập phân bị chặn (FR-06)

**C-FR14 – Admin category:**

- [ ] Admin login → mở tab Danh mục
- [ ] Danh sách category hiển thị ID + tên
- [ ] Thêm category tên hợp lệ → xuất hiện trong danh sách
- [ ] Tên rỗng → không tạo, có lỗi
- [ ] Tên chỉ khoảng trắng → không tạo
- [ ] Tên trùng → ghi observation (SRS không cấm)
- [ ] Xóa category → biến mất khỏi danh sách
- [ ] Xóa chỉ đúng category được chọn, không xóa seed khác
- [ ] User thường không vào được Admin UI
- [ ] User thường không vào được route admin trực tiếp (FR-12, kiểm qua UI)
- [ ] Tên có ký tự đặc biệt/HTML → hiển thị an toàn (SEC-04)
- [ ] Tên dài (255 ký tự) → ghi observation nếu SRS không giới hạn
- [ ] Category mới xuất hiện sau reload
- [ ] Không thể sửa category nếu SRS chỉ cho thêm/xem/xóa (ghi observation)

**Xong khi:** 3 file test design, mỗi file ≥12 TC **automated**, mọi expected có nguồn SRS, có ghi chú mơ hồ và case không automate được (nếu có).

### P2 – Data-driven (0.5h)

Tạo 3 file `data/<feature>.cases.json`:

```json
{
  "feature": "A-FR02",
  "cases": [
    {
      "id": "A-TC-01",
      "title": "Đăng nhập thành công",
      "type": "positive",
      "requirement": "FR-02",
      "data": {
        "email": "at_{unique}@test.com",
        "password": "Test1234!",
        "wrongAttempts": 0,
        "waitMs": 0
      },
      "expected": {
        "url": "/",
        "visibleText": "Đăng xuất",
        "assertion": "url+text"
      }
    }
  ]
}
```

Quy ước:

- Mọi input/expected nằm trong JSON; spec chỉ đọc và dùng.
- `{unique}` được thay bằng timestamp/random trong helper.
- Không đưa token, password thật của seed vào JSON nếu không cần; dùng biến môi trường hoặc helper.
- Mỗi case có `expected.assertion` để biết pattern chính; suite vẫn phải có ≥3 pattern.
- Validate: `node -e "JSON.parse(require('fs').readFileSync('data/A-FR02.cases.json'))"`.

**Xong khi:** 3 JSON hợp lệ, số case khớp test design, không hardcode test data trong spec.

### P3 – Sinh script (2.5h)

Mỗi feature:

- `tests/23120190_<feature>.spec.ts`: đọc JSON, loop case, gọi page object.
- `pages/<Feature>Page.ts`: selector + action nhỏ, không chứa expected.
- `fixtures/runInfo.ts`: annotation `Run by: 23120190`, `Run at: <ISO>` cho mọi test.
- `playwright.config.ts`: 3 project, `metadata: { 'Run by': '23120190' }`, `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, timeout 60s.
- Login helper: tạo user qua API cho A-FR02; login UI cho B/C; admin login UI cho C.
- Cleanup: category tạo ra phải xóa trong `afterEach`/`finally`; cart dùng context mới.
- Không `waitForTimeout` trừ lockout 30s; dùng `expect(...).toBeVisible()`.
- Không đổi expected cho khớp SUT; test fail là ứng viên bug.

**Xong khi:** mỗi spec chạy hết case trên Chromium với `--reporter=line`, không lỗi cú pháp; debug log ghi pass/fail.

### P4 – Review và fix (1.5h)

Reviewer đọc SRS + test design + spec + debug log, tìm:

- Selector dễ vỡ: `nth-child`, CSS class, text trùng, XPath tuyệt đối.
- Assertion yếu: chỉ check URL, không check nội dung; không check số lượng/giá.
- Thiếu edge case hoặc gộp case.
- `waitForTimeout`, race condition, test phụ thuộc thứ tự.
- Data hardcode, dùng chung state, không cleanup.
- Expected bị sửa theo SUT.
- Chỉ chạy được Chromium, không tương thích WebKit/Firefox.
- Thiếu ≥3 assertion pattern.

Mỗi finding ghi: ID | severity | mô tả | bằng chứng | vì sao AI bỏ sót | cách sửa.

Task fix theo finding; không xóa case fail, không hạ expected. Cập nhật `docs/review/<feature>.md`.

**Xong khi:** finding high/medium được fix hoặc documented; spec vẫn ≥12 case; chạy line reporter không lỗi kỹ thuật.

### P5 – Official run (1h)

Sinh viên tự chạy:

```bash
scripts/reset_sut.sh
./scripts/run_official.sh
```

Script loop 3 feature × 3 browser, mỗi lượt:

```bash
PLAYWRIGHT_HTML_REPORT="reports/$FEATURE/$BROWSER" \
PLAYWRIGHT_JSON_OUTPUT_NAME="reports/$FEATURE/$BROWSER/results.json" \
npx playwright test "tests/23120190_${FEATURE}-*.spec.ts" \
  --project="$BROWSER" --reporter=html,json
```

- 9 report HTML; mở kiểm tra "Run by: 23120190" + timestamp ISO.
- Copy screenshot fail vào `evidence/failures/<feature>/<browser>/`.
- Không sửa report sau khi chạy.
- Chụp màn hình report + `whoami`/`hostname` cho video.

**Xong khi:** đủ 9 `index.html`, mỗi report có Run by + timestamp, JSON có số liệu thật.

### P6 – Bug report (0.75h)

- Đọc failure từ JSON/report, đối chiếu expected SRS.
- Phân loại: `GENUINE_BUG` / `EXPECTED_AMBIGUOUS` / `TEST_BUG` / `ENV_FLAKY`.
- Chỉ bug thật (fail assertion + tái hiện được) mới vào bug report.
- Mỗi bug: title, feature, requirement, environment, steps, expected, actual, screenshot, severity đề xuất, GitHub issue body.
- Sinh viên tạo Issue trên GitHub, upload screenshot, dán link vào `report/bug-report.md`.
- Không bịa bug; nếu không có bug, ghi rõ "không phát hiện bug mới" + giải thích.

**Xong khi:** bug report khớp evidence; mỗi Issue có screenshot; link issue nằm trong report.

### P7 – Report, AI audit, AI critique (1h)

- `report/MAIN_REPORT.md`: environment, feature selection, test design, AI generation process, human review/fix + AI gaps, execution results 9 runs, bug report, limitations, AI critique, audit appendix.
- `report/AI_AUDIT_REPORT.md`: lấy từ `report/AI_LOG.md`, đủ tool/date/prompt/output; Human review do sinh viên điền.
- `report/AI_CRITIQUE.md`: 200–300 từ, phân tích AI sai/thiếu ở đâu, vì sao, bài học.
- `README.md`: bảng tự chấm 25/25/25/15/10, test summary (feature, TC, executed, passed, failed, browser runs, bugs), link video, link report.
- PDF: `scripts/build_pdf.sh` dùng pandoc/LaTeX.

**Xong khi:** report không có số liệu bịa; mọi link hoạt động; AI critique đúng 200–300 từ.

### P8 – Agent Skill + video (1h)

- Skill `skills/playwright-data-driven/SKILL.md`:
  - Input: feature, URL, SRS section, output dir.
  - Steps: design ≥12 TC automated → data JSON → spec → chạy 3 browser → report.
  - Guardrails: không sửa expected, không tạo official report, không bịa kết quả.
- Chạy skill trên A-FR02, lưu `skill_runs/A-FR02/run_log.md`.
- Video 1 (Task 2): ≥5 phút, tiếng Việt, unlisted YouTube; demo 1 script end-to-end, multi-browser, HTML report, 1 fix AI, `whoami`/`hostname` hoặc facecam.
- Video 2 (skill): 3–5 phút, demo skill trên 1 feature hoàn chỉnh.
- Có thể gộp nếu video 1 thể hiện đủ skill; nhưng thà 2 video riêng để đủ điểm.

**Xong khi:** 2 link YouTube unlisted; video có giọng thật; skill chạy lại được.

### P9 – Đóng gói (0.25h)

- `git log --oneline --stat` → lọc commit đụng `.spec.ts` → `report/git-commit-log.txt`; đảm bảo ≥8.
- Kiểm tra zip đủ: report MD+PDF, AI audit, AI critique, README, git log, bug report, HTML reports, link repo/video, skill.
- Tên: `23120190_HW04_AI_Automation_<điểm>.zip`.
- Không gồm `node_modules`, `eshop-sut`, `test-results`, `playwright-report` tạm.

**Xong khi:** checklist final pass; zip mở được; nộp Moodle trước deadline.

---

## 6. Kế hoạch commit (≥8 commit đụng spec)

| # | Commit message | File chính |
|---|---|---|
| 1 | `test: add playwright skeleton and A-FR02 smoke spec` | config + `A-FR02.spec.ts` skeleton |
| 2 | `test(A-FR02): add data-driven login cases` | `A-FR02.spec.ts` + data |
| 3 | `test(A-FR02): add lockout edge cases and stable selectors` | `A-FR02.spec.ts` |
| 4 | `test(B-FR07): add data-driven cart cases` | `B-FR07.spec.ts` + data |
| 5 | `test(B-FR07): add cart edge cases and total assertions` | `B-FR07.spec.ts` |
| 6 | `test(C-FR14): add data-driven category cases` | `C-FR14.spec.ts` + data |
| 7 | `test(C-FR14): add access control and validation cases` | `C-FR14.spec.ts` |
| 8 | `test: align specs across browsers and add run-by metadata` | cả 3 spec + fixture |
| 9 | `test: fix review findings for login and cart` | spec sửa |
| 10 | `test: fix review findings for admin category` | spec sửa |

> Commit 1 phải có ít nhất một file `.spec.ts` để được tính. Các commit docs/report không tính vào 8.

---

## 7. Phân bổ thời gian (10h)

| Phase | Thời gian |
|---|---|
| P0 Setup/recon | 0.5h |
| P1 Test design | 1.5h |
| P2 Data | 0.5h |
| P3 Script | 2.5h |
| P4 Review/fix | 1.5h |
| P5 Official run | 1h |
| P6 Bug report | 0.75h |
| P7 Report/audit/critique | 1h |
| P8 Skill/video | 0.75h |
| P9 Package | 0.25h |
| **Tổng** | **10h** |

---

## 8. Definition of Done

- [ ] 3 feature đúng HW02: A-FR02, B-FR07, C-FR14.
- [ ] Mỗi feature ≥12 TC automated; tổng ≥36.
- [ ] Data trong `data/*.json`; không hardcode test data.
- [ ] ≥3 assertion pattern, có bảng chứng minh trong README/report.
- [ ] 9 HTML report (3 feature × 3 browser), mỗi report có "Run by: 23120190" + ISO timestamp.
- [ ] Bug report + GitHub Issues + screenshot.
- [ ] AI Audit Report đủ entry; AI Critique 200–300 từ.
- [ ] Main report MD + PDF.
- [ ] README tự chấm + test summary.
- [ ] ≥8 commit đụng `.spec.ts`; `git-commit-log.txt`.
- [ ] Video Task 2 ≥5 phút + video skill; unlisted YouTube; giọng thật; `whoami`/`hostname` hoặc facecam.
- [ ] Agent Skill + `skill_runs/A-FR02/run_log.md`.
- [ ] Zip đúng tên, đủ nội dung, nộp Moodle.

---

## 9. Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| SUT có bug làm test fail | Đúng mục đích; triage thành bug report, không sửa expected |
| Lockout 30s làm suite chậm | Chỉ 1 test chờ 31s; `test.setTimeout(60000)` |
| WebKit thiếu dependency | `npx playwright install --with-deps webkit`; chạy trên Linux |
| Report không hiện "Run by" | Dùng cả config `metadata` + annotation fixture; mở report kiểm tra |
| Data pollution (category/cart) | Reset SUT trước official; unique data; cleanup |
| AI dùng selector CSS dễ vỡ | Reviewer bắt buộc; thay bằng role/label/text |
| AI sửa expected cho pass | Reviewer đối chiếu SRS; cấm |
| Video quá ngắn | Script trước, quay 1 lần liền mạch; tối thiểu 5 phút |
| Quên log AI | Mọi prompt chính thức bắt đầu `Ghi vào log.`; kiểm tra trước khi nộp |

---

## 10. Thứ tự dùng prompt

1. `PROMPTS_GENERATE.md` → P0–P4.
2. `PROMPTS_EXECUTE.md` → P5–P6.
3. `PROMPTS_REPORT.md` → P7–P9.

Mỗi prompt đều có cụm `Ghi vào log.` ở đầu. Khi chép prompt vào `report/AI_LOG.md`, bỏ cụm đó.
