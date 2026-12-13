- **ID:** BUG-04 | **Feature:** A-FR02 | **Test case:** A12
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: critical`, `priority: P1`, `module: login`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#4](https://github.com/tzin1401/testing-hw04/issues/4)

## Mô tả lỗi
Input mật khẩu không che ký tự; mật khẩu người dùng hiện rõ trên màn hình và đọc được từ `input.value`.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_A-FR02-*.spec.ts --project=chromium -g "A12" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Input thứ 2 có `type="text"`; DOM có 1 input `type=text` chứa đúng chuỗi mật khẩu.

## Expected result
Input `type="password"`, không hiển thị rõ mật khẩu.

Căn cứ SRS:
- FR-22 (R:254): "Trường Mật khẩu phải dùng `type=\"password\"` (không hiển thị rõ)."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Login.jsx`: input mật khẩu khai báo `type="text"`.

## Evidence
- Screenshot: ![BUG-04](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-04/A12-password-plaintext.png)
- Report: [reports/A-FR02/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/A-FR02/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
