# G6 – Final checklist trước official run

- **Ngày:** 2026-12-13
- **Phạm vi:** 3 spec, 3 data, 3 review, `playwright.config.ts`, `fixtures/runInfo.ts`, `agent.md`, `PLAN_HW04.md`.
- **Lệnh kiểm:** `npx playwright test --list`, `python3 -m json.tool`, `git log`.

## 1. Bảng kiểm

| # | Mục | Kết quả | Bằng chứng | Việc cần làm |
|---|---|---|---|---|
| 1 | Đủ 3 feature, mỗi feature ≥12 test automated, tổng ≥36 | **PASS** | `A/B/C-FR02/07/14.cases.json` mỗi file 14 case; `--list` = **126 test** (42 × 3 browser) | — |
| 2 | Data-driven: input/expected trong JSON, không hardcode test data | **FAIL → đã fix (mục 4)** | Spec load `loadCases(...)`; nhưng A13 hardcode `'Chào, QA Login'` tại `tests/23120190_A-FR02-login.spec.ts:197,205` (data đã có `expected.visibleText`); C11 hardcode `'admin@eshop.com'` tại `tests/23120190_C-FR14-category.spec.ts:253` dù đã import `ADMIN_EMAIL` | Thay bằng `expected.visibleText` và `ADMIN_EMAIL`; 1–2 commit spec |
| 3 | ≥3 assertion pattern | **PASS** | URL: `toHaveURL` (A, B); text/visible: `toBeVisible`, `toContainText`, `toHaveText` (A, B, C); count/value: `toHaveCount`, `toHaveAttribute`, `toHaveLength`, `toHaveValue` (A, B, C); soft/poll: `expect.soft` (3 file), `expect.poll` (C) | — |
| 4 | 3 project browser + metadata + fixture annotation | **PASS** | `playwright.config.ts` có chromium/firefox/webkit, `metadata: { 'Run by': '23120190' }`; `fixtures/runInfo.ts` tự thêm annotation `Run by` + `Run at` ISO | — |
| 5 | Không lạm dụng `waitForTimeout`; lockout có timeout đủ | **PASS** | Toàn suite chỉ 1 chỗ: `tests/23120190_A-FR02-login.spec.ts:93`, chờ `waitMs + 2000` = 33 giây cho khóa 30 giây, timeout test 60 giây, có comment lý do | — |
| 6 | Test độc lập, cleanup, context mới | **PASS** | Mỗi test context mới; C có `beforeEach` dọn rác `QA14_`/rỗng và `afterEach` xóa ID mới ngoài baseline, không xóa seed; B dùng giỏ trong context; A dùng user unique mỗi test | A chưa dọn user tạo qua API (AF-06, Low) — official run phải reseed DB |
| 7 | Expected theo SRS, không skip/nuốt lỗi | **PASS** | `git log -- data/` chỉ có commit G2 `a06215e`, G3–G5 không sửa data; không có `test.skip`/`fixme`; 5 fail A, 13 fail B, 3 fail C giữ nguyên làm evidence | — |
| 8 | Agent không tạo/sửa `reports/` | **PASS** | Không tồn tại thư mục `reports/`; config chỉ reporter `line`; agent chưa từng chạy `--reporter=html` | Official run do sinh viên chạy |
| 9 | Kế hoạch commit đủ ≥8 commit đụng `.spec.ts` | **PASS – 8/8** | `be811f5`, `ed09bac`, `d1b13bc` (G3) + `00161c0`, `7356ed0`, `723f957` (G5) + `eb44544`, `f08a4dd` (fix G6) | — |

## 2. Rủi ro còn lại (không chặn lần chạy official)

| Rủi ro | Ảnh hưởng | Xử lý |
|---|---|---|
| `scripts/reset_sut.sh` và `scripts/run_official.sh` chưa tồn tại | Không thể chạy official đúng quy trình | X0 tạo script; kiểm `bash -n` + `--list` trước khi chạy |
| Firefox/WebKit chưa chạy lại sau G5 | Có thể lộ lỗi selector/dialog khác browser | Official run phủ đủ 9 lượt; X1/X2 triage nếu fail |
| DB đang có user test + category rác từ các lần chạy Chromium | C01/C02 hard-assert 3 dòng seed có thể fail | Reseed DB trước official (CF-05) |
| A06 chờ 33 giây, sát timeout 60 giây | Chậm nhưng không quá timeout | Giữ nguyên; nếu CI chậm, tăng timeout riêng cho A06 |
| WebKit cần lib host đã copy thủ công | Cài lại browser có thể hỏng WebKit | Không `playwright install` lại trước official |

## 3. Kết luận

**SẴN SÀNG CHẠY OFFICIAL** về mặt script và dữ liệu: đủ 42 case automated, 3 browser, 9 lượt report, metadata/annotation đầy đủ, không có report do agent tạo.

**CHƯA SẴN SÀNG NỘP** cho đến khi tạo `scripts/reset_sut.sh` + `scripts/run_official.sh` (X0). Hai việc còn lại của G6 đã xong: 2 hardcode Low đã fix, commit spec đã đủ 8/8.

## 4. G6 follow-up – fix 2 hardcode (2026-12-13)

| Finding | Đã sửa | Bằng chứng | Kiểm lại |
|---|---|---|---|
| A13 hardcode `'Chào, QA Login'` | Dùng `expected.visibleText`; `LoginPage.expectLoggedIn(greeting)` nhận nguyên câu từ data thay vì tự ghép `Chào,` | `tests/23120190_A-FR02-login.spec.ts:39,57,98,198,207`; `pages/LoginPage.ts:45-48` | A: **9 pass / 5 fail**, đúng 5 bug cũ (A03, A06, A07, A12, A13) |
| C11 hardcode `'admin@eshop.com'` | Dùng hằng `ADMIN_EMAIL` đã import | `tests/23120190_C-FR14-category.spec.ts:253` | C: **11 pass / 3 fail**, đúng 3 bug cũ (C05, C06, C11) |

Hai fix này tạo được **2 commit đụng `.spec.ts`** (A và C): `eb44544`, `f08a4dd`, đưa tổng từ 6 lên **8/8**. Không đổi expected, không đổi data, không skip.

Sau follow-up: mục 2 **PASS**, mục 9 **PASS (8/8)**; chỉ còn X0 tạo script trước khi chạy official.

