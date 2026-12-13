- **ID:** BUG-01 | **Feature:** A-FR02 | **Test case:** A03, A13
- **Phát hiện bởi:** AI-generated (spec) – sinh viên review
- **Labels:** `type: bug`, `severity: major`, `priority: P1`, `module: login`, `status: new` _(severity/priority: đề xuất của AI, sinh viên review)_
- **GitHub Issue:** [#1](https://github.com/tzin1401/testing-hw04/issues/1)

## Mô tả lỗi
Mỗi lần đăng nhập sai, SUT cộng 2 vào `login_attempts` thay vì 1. Vì ngưỡng khóa là `>= 3`, tài khoản bị khóa chỉ sau 2 lần sai; lần đăng nhập đúng tiếp theo bị từ chối.

## Môi trường
- OS: Linux (Ubuntu), Node v22.22.1, Playwright 1.66.0
- SUT: `eshop-sut@85af3ba`, backend `http://127.0.0.1:3000`, web `http://127.0.0.1:5173`, admin `http://127.0.0.1:5174`
- Lần chạy: official 2026-12-14 02:30 (+07), Chromium/Firefox/WebKit
- Tài khoản: admin seed `admin@eshop.com`, user seed `test@eshop.com`

## Steps to reproduce
1. `./scripts/reset_sut.sh` để seed lại DB.
2. `npx playwright test tests/23120190_A-FR02-*.spec.ts --project=chromium -g "A03" --reporter=line`
3. Hoặc mở report official và xem test tương ứng.

## Actual result
A03: sau 2 lần sai, đăng nhập đúng vẫn ở `/login`. A13: chuỗi 2 sai → đúng → 2 sai → đúng, lần đúng đầu tiên đã thất bại.

## Expected result
Mỗi lần sai tăng đúng 1; chỉ khóa từ lần sai thứ 3; lần đúng thứ 3 phải vào `/`.

Căn cứ SRS:
- FR-02 (R:41): "Sau mỗi lần đăng nhập sai, hệ thống tăng bộ đếm lên **đúng 1 đơn vị**."
- FR-02 (R:42): "Nếu đăng nhập sai từ **3 lần trở lên** liên tiếp, tài khoản bị tạm khóa **30 giây**."

## Root cause (tham khảo)
`eshop-sut/backend/server.js:54` dùng `user.login_attempts + 2`; ngưỡng `>= 3` tại dòng 56.

## Evidence
- Screenshot: ![BUG-01](https://raw.githubusercontent.com/tzin1401/testing-hw04/main/evidence/bugs/BUG-01/A03-sau-2-lan-sai.png)
- Report: [reports/A-FR02/chromium/index.html](https://github.com/tzin1401/testing-hw04/blob/main/reports/A-FR02/chromium/index.html)
- Kết quả giống nhau trên Chromium/Firefox/WebKit (`flaky = 0`).
