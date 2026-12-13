- **ID:** BUG-11 | **Feature:** B-FR07 | **Test case:** B14
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: minor`, `priority: P3`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#11](https://github.com/tzin1401/testing-hw04/issues/11)

## Mô tả lỗi
Header bảng giỏ sai tên cột so với SRS.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B14" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Header: ["Sản phẩm", "Giá", "Số lượng", "Thành tiền", "Thao tác"].

## Expected result
Header: ["Sản phẩm", "Đơn giá", "Số lượng", "Thành tiền", "Thao tác"].

Căn cứ SRS:
- FR-07 (R:95): "các cột: **Sản phẩm**, **Đơn giá**, **Số lượng** ...".

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:33`: `<th>Giá</th>`.

## Evidence
- Screenshot: ![BUG-11](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-11/B14-header-Gia.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
