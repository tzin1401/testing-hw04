- **ID:** BUG-15 | **Feature:** C-FR14 | **Test case:** C05, C06
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: admin`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#15](https://github.com/tzin1401/testing-hw04/issues/15)

## Mô tả lỗi
Form không validate tên bắt buộc; backend lưu nguyên giá trị rỗng/khoảng trắng.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_C-FR14-*.spec.ts --project=chromium -g "C05" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Thêm tên rỗng: tạo dòng mới ID #6 với tên trống, không có thông báo lỗi. Tên toàn khoảng trắng cũng được lưu.

## Expected result
Không tạo danh mục; hiển thị lỗi tên bắt buộc.

Căn cứ SRS:
- FR-14 (R:189): "Tên danh mục là bắt buộc, không được để trống."

## Root cause (tham khảo)
`eshop-sut/backend/server.js:249-255`: POST `/api/categories` không kiểm tra `name`; `frontend-admin/src/App.jsx:143-151` không validate trước khi gửi.

## Evidence
- Screenshot: ![BUG-15](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-15/C05-dong-ten-rong.png)
- Screenshot: ![BUG-15](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-15/C06-ten-khoang-trang.png)
- Report: [reports/C-FR14/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/C-FR14/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
