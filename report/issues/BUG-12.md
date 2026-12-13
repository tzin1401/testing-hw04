- **ID:** BUG-12 | **Feature:** B-FR07 | **Test case:** B08
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: minor`, `priority: P2`, `module: cart`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#12](https://github.com/tzin1401/testing-hw04/issues/12)

## Mô tả lỗi
Nhãn tổng tiền sai so với SRS.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_B-FR07-*.spec.ts --project=chromium -g "B08" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
Hiển thị "Tổng tạm tính: 60,000,000 ₫"; không có "Tổng cộng".

## Expected result
Nhãn "Tổng cộng".

Căn cứ SRS:
- FR-07 (R:99): "Tổng tiền hiển thị nhãn chính xác: **\"Tổng cộng\"** (không phải \"Tổng tạm tính\")."

## Root cause (tham khảo)
`eshop-sut/frontend-web/src/pages/Cart.jsx:63`: text `Tổng tạm tính:`.

## Evidence
- Screenshot: ![BUG-12](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-12/B08-nhan-tong-tam-tinh.png)
- Report: [reports/B-FR07/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/B-FR07/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
