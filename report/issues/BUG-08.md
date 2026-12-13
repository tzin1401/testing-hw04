- **ID:** BUG-08 | **Feature:** B-FR07 | **Test case:** B09, B10
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#8](https://github.com/tzin1401/testing-hw04/issues/8)

## Mô tả lỗi
Nút Xóa thực hiện xóa ngay, không có dialog xác nhận.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B09" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
B09: bấm Xóa không có dialog, dòng biến mất (giỏ 0 dòng). B10: item bị xóa ngay, không thể hủy.

## Expected result
Hiện dialog xác nhận; Hủy thì giữ dòng, Đồng ý thì xóa.

Căn cứ SRS:
- FR-07 (R:97): "Nút **Xóa sản phẩm** phải có dialog xác nhận trước khi thực hiện."
- FR-24 (R:268): "Khi xóa item khỏi giỏ phải có dialog xác nhận."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:47-55`: `onClick={() => removeFromCart(index)}` gọi trực tiếp, không `confirm`.

## Evidence
- Screenshot: ![BUG-08](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-08/B09-xoa-khong-dialog.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
