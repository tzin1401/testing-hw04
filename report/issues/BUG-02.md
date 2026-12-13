- **ID:** BUG-02 | **Feature:** A-FR02 | **Test case:** A06
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: login`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#2](https://github.com/tzin1401/testing-hw04/issues/2)

## Mô tả lỗi
Thời hạn khóa hardcode 180 giây, gấp 6 lần SRS.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_A-FR02-*.spec.ts --project=chromium -g "A06" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Sau khi bị khóa, chờ 33 giây (30 giây + 3 giây biên) rồi đăng nhập đúng vẫn thất bại và vẫn ở `/login`.

## Expected result
Sau 30 giây, khóa phải hết và đăng nhập đúng phải thành công.

Căn cứ SRS:
- FR-02 (R:42): "tài khoản bị tạm khóa **30 giây** (môi trường demo)."

## Root cause (tham khảo)
`eshop-sut/backend/server.js:57`: `Date.now() + 180000`.

## Evidence
- Screenshot: ![BUG-02](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-02/A06-sau-33-giay-van-khoa.png)
- Report: [reports/A-FR02/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/A-FR02/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
