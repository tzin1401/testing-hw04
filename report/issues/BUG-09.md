- **ID:** BUG-09 | **Feature:** B-FR07 | **Test case:** B12
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: minor`, `priority: P2`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#9](https://github.com/tzin1401/testing-hw04/issues/9)

## Mô tả lỗi
Navbar không hiển thị số lượng sản phẩm trong giỏ.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B12" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Sau khi thêm sản phẩm, link `Giỏ hàng` chỉ có text, không có badge `2`.

## Expected result
Link Giỏ hàng hiển thị badge tổng số lượng.

Căn cứ SRS:
- FR-23 (R:261): "Link \"Giỏ hàng\" phải hiển thị **badge số lượng** sản phẩm trong giỏ."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/App.jsx:23`: link Giỏ hàng không render badge.

## Evidence
- Screenshot: ![BUG-09](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-09/B12-khong-badge.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
