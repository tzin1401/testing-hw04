- **ID:** BUG-10 | **Feature:** B-FR07 | **Test case:** B01
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: minor`, `priority: P2`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#10](https://github.com/tzin1401/testing-hw04/issues/10)

## Mô tả lỗi
Giỏ trống chỉ có message và link, không có hình/icon minh họa.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B01" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
`main img, main svg` trả 0 phần tử khi giỏ trống.

## Expected result
Empty state có hình minh họa + thông báo rõ ràng.

Căn cứ SRS:
- FR-07 (R:100): "Giỏ hàng trống phải có hình minh họa và thông báo rõ ràng."
- FR-24 (R:269): "Trang trống (Empty State) phải có icon/hình minh họa và message thân thiện."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:20-26`: empty state chỉ có `h2` + `Link`.

## Evidence
- Screenshot: ![BUG-10](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-10/B01-empty-state-khong-hinh.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
