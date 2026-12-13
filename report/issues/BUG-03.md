- **ID:** BUG-03 | **Feature:** A-FR02 | **Test case:** A07
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: login`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#3](https://github.com/tzin1401/testing-hw04/issues/3)

## Mô tả lỗi
Input email không có `type="email"` nên HTML5 không validate; form vẫn gửi request với email `abc`.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_A-FR02-*.spec.ts --project=chromium -g "A07" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Input email có `type="text"`. Nhập `abc` rồi submit vẫn tạo 1 request `POST /api/login`.

## Expected result
Input `type="email"`; browser chặn submit email sai; 0 request.

Căn cứ SRS:
- FR-02 (R:44): "Trường email phải dùng `type=\"email\"` (có validate HTML5 format)."
- FR-22 (R:253): "Trường Email phải dùng `type=\"email\"`."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Login.jsx`: input email khai báo `type="text"`.

## Evidence
- Screenshot: ![BUG-03](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-03/A07-email-type-text.png)
- Report: [reports/A-FR02/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/A-FR02/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
