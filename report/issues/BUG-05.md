- **ID:** BUG-05 | **Feature:** B-FR07 | **Test case:** B02
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#5](https://github.com/tzin1401/testing-hw04/issues/5)

## Mô tả lỗi
Lần click đầu trên nút Thêm vào giỏ hàng không có tác dụng; không có toast, badge hay đổi text.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B02" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Click đúng 1 lần: không có feedback; mở giỏ thấy 0 dòng.

## Expected result
Thêm 1 dòng sản phẩm và có phản hồi trực quan (toast/badge/nút đổi text).

Căn cứ SRS:
- FR-06 (R:86): "sau khi bấm hiển thị phản hồi trực quan (toast notification hoặc badge cập nhật)."
- FR-24 (R:267): "Sau khi bấm \"Thêm vào giỏ\", phải có phản hồi trực quan (toast/badge)."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/ProductDetail.jsx:22-25`: `if (clickCount === 0) { setClickCount(1); return; }` nuốt click đầu.

## Evidence
- Screenshot: ![BUG-05](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-05/B02-click-dau-bi-nuot.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
