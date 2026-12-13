- **ID:** BUG-06 | **Feature:** B-FR07 | **Test case:** B03
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#6](https://github.com/tzin1401/testing-hw04/issues/6)

## Mô tả lỗi
Giỏ không merge sản phẩm trùng; mỗi lần thêm tạo dòng mới.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B03" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Thêm iPhone 15 Pro Max 2 lần: 2 dòng, mỗi dòng số lượng 1, tổng 60,000,000 ₫.

## Expected result
1 dòng duy nhất với số lượng 2, thành tiền 60,000,000 ₫.

Căn cứ SRS:
- FR-07 (R:96): "Thêm cùng một sản phẩm vào giỏ sẽ tăng số lượng, không tạo dòng mới."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/context/CartContext.jsx`: `addToCart` luôn `push` item mới.

## Evidence
- Screenshot: ![BUG-06](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-06/B03-hai-dong-trung.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
