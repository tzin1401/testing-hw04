- **ID:** BUG-16 | **Feature:** C-FR14 | **Test case:** C11
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: critical`, `priority: P0`, `module: admin`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#16](https://github.com/tzin1401/testing-hw04/issues/16)

## Mô tả lỗi
API `/api/admin/*` và Admin UI không kiểm tra role; token user thường vẫn truy cập được.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_C-FR14-*.spec.ts --project=chromium -g "C11" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Với token `test@eshop.com`: `GET /api/admin/users` và `GET /api/admin/orders` trả **200**; Admin UI render; bảng Người dùng 29 dòng, thấy `admin@eshop.com`; bảng Danh mục 3 dòng.

## Expected result
Trả 401/403; không render Admin UI; không lộ users/orders/categories.

Căn cứ SRS:
- FR-12 (R:176-179): Phân hệ Admin chỉ dành cho tài khoản có role = 'admin'; mọi API /api/admin/* phải yêu cầu JWT hợp lệ và role admin.

## Root cause (tham khảo)
`eshop-sut/backend/server.js`: các route `/api/admin/*` chỉ dùng `authenticateToken`, không kiểm tra `role`.

## Evidence
- Screenshot: ![BUG-16](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-16/C11-user-token-vao-admin.png)
- Report: [reports/C-FR14/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/C-FR14/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
