- **ID:** BUG-07 | **Feature:** B-FR07 | **Test case:** B04, B05, B06
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#7](https://github.com/tzin1401/testing-hw04/issues/7)

## Mô tả lỗi
Bảng giỏ chỉ có nút Xóa, không có nút tăng/giảm số lượng.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B04" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Không tìm thấy button `+` hoặc `-` trong dòng sản phẩm; B06 không thể kiểm tra biên số lượng = 1.

## Expected result
Mỗi dòng có nút `+` và `-`; số lượng/thành tiền/tổng cập nhật.

Căn cứ SRS:
- FR-07 (R:95): "**Số lượng** (có nút +/- để chỉnh)".

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:45-57`: dòng giỏ chỉ render nút Xóa.

## Evidence
- Screenshot: ![BUG-07](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-07/B04-khong-co-nut-plus.png)
- Screenshot: ![BUG-07](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-07/cart-khong-co-nut-plus.jpg)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
