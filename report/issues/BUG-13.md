- **ID:** BUG-13 | **Feature:** B-FR07 | **Test case:** B11
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: minor`, `priority: P2`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#13](https://github.com/tzin1401/testing-hw04/issues/13)

## Mô tả lỗi
Khi giỏ có sản phẩm, chỉ có link `← Mua tiếp`; không có `Tiếp tục mua sắm`.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B11" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Link "Tiếp tục mua sắm" không tồn tại; link hiện tại là "← Mua tiếp".

## Expected result
Nút "Tiếp tục mua sắm" đưa về trang chủ.

Căn cứ SRS:
- FR-07 (R:98): "Có nút **Tiếp tục mua sắm** để quay về trang chủ."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:67`: link `← Mua tiếp`.

## Evidence
- Screenshot: ![BUG-13](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-13/B11-mua-tiep.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
