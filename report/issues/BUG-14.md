- **ID:** BUG-14 | **Feature:** B-FR07 | **Test case:** B13
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#14](https://github.com/tzin1401/testing-hw04/issues/14)

## Mô tả lỗi
Input số lượng không chặn 0; sản phẩm được thêm với số lượng 0 và thành tiền 0 ₫.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B13" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Nhập 0, bấm thêm: giỏ có dòng `iPhone 15 Pro Max | 0 | 0 ₫`. Input không báo invalid; giá trị 1.5 bị HTML5 chặn.

## Expected result
Chỉ nhận số nguyên dương >= 1; 0/âm/thập phân bị chặn hoặc clamp; không có dòng 0.

Căn cứ SRS:
- FR-06 (R:86): "Có ô nhập **Số lượng** (chỉ nhận số nguyên dương, tối thiểu là 1)."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/ProductDetail.jsx:27`: `parseInt(quantity)` không kiểm tra >= 1; input không có `min`.

## Evidence
- Screenshot: ![BUG-14](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-14/B13-gio-so-luong-0.jpg)
- Screenshot: ![BUG-14](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-14/B13-man-hinh-sau-khi-chay.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
