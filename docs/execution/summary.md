# X4 – Tổng hợp kết quả official (9 lượt)

- **Ngày đọc:** 2026-12-14
- **Nguồn:** 9 cặp `reports/<feature>/<browser>/index.html` + `results.json` (Playwright JSON reporter).
- **SUT baseline:** `85af3ba875c88283615e22cb108f13e2fccaf0e9`
- **Nguyên tắc:** số liệu đọc trực tiếp từ JSON; không sửa report, không chạy lại test.

## 1. Bảng 9 lượt

| Feature | Browser | Tests | Passed | Failed | Skipped | Duration | Report |
|---|---|---:|---:|---:|---:|---:|---|
| A-FR02 | chromium | 14 | 9 | 5 | 0 | 97.6s | `reports/A-FR02/chromium/index.html` |
| A-FR02 | firefox | 14 | 9 | 5 | 0 | 116.0s | `reports/A-FR02/firefox/index.html` |
| A-FR02 | webkit | 14 | 9 | 5 | 0 | 106.8s | `reports/A-FR02/webkit/index.html` |
| B-FR07 | chromium | 14 | 1 | 13 | 0 | 142.6s | `reports/B-FR07/chromium/index.html` |
| B-FR07 | firefox | 14 | 1 | 13 | 0 | 174.6s | `reports/B-FR07/firefox/index.html` |
| B-FR07 | webkit | 14 | 1 | 13 | 0 | 151.8s | `reports/B-FR07/webkit/index.html` |
| C-FR14 | chromium | 14 | 11 | 3 | 0 | 69.7s | `reports/C-FR14/chromium/index.html` |
| C-FR14 | firefox | 14 | 11 | 3 | 0 | 84.2s | `reports/C-FR14/firefox/index.html` |
| C-FR14 | webkit | 14 | 11 | 3 | 0 | 79.5s | `reports/C-FR14/webkit/index.html` |

## 2. Tổng hợp

| Phạm vi | Lượt test | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| A-FR02 | 42 | 27 | 15 | 0 |
| B-FR07 | 42 | 3 | 39 | 0 |
| C-FR14 | 42 | 33 | 9 | 0 |
| **Toàn suite** | **126** | **63** | **63** | **0** |

- Mỗi browser cho kết quả **giống hệt nhau**: A 9/5, B 1/13, C 11/3 (pass/fail).
- `flaky = 0` ở cả 9 lượt → suite ổn định, fail không phải race.

## 3. Danh sách fail (21 case, lặp lại ở 3 browser)

Ảnh: `evidence/failures/<feature>/<browser>/<test-folder>/test-failed-1.png`. Bảng ghi đường dẫn ảnh chromium; firefox/webkit có cùng tên thư mục.

### A-FR02

| ID | Test | Kỳ vọng (test design) | Thực tế / lỗi | Ảnh (chromium) |
|---|---|---|---|---|
| A03 | A03 Sai mật khẩu 2 lần vẫn chưa khóa | Lần đúng thứ 3 phải thành công; URL `/`; không có thông báo khóa. | Error: expect(page).toHaveURL(expected) failed / Expected pattern: /\/$/ / Received string:  "http://127.0.0.1:5173/login" | `evidence/failures/A-FR02/chromium/23120190_A-FR02-login-A03-Sai-mật-khẩu-2-lần-vẫn-chưa-khóa-chromium/test-failed-1.png` |
| A06 | A06 Hết 30 giây đăng nhập lại thành công | URL `/`; header `Chào`; không còn lỗi khóa. | Error: expect(page).toHaveURL(expected) failed / Expected pattern: /\/$/ / Received string:  "http://127.0.0.1:5173/login" | `evidence/failures/A-FR02/chromium/23120190_A-FR02-login-A06--410f1-ây-đăng-nhập-lại-thành-công-chromium/test-failed-1.png` |
| A07 | A07 Email sai format bị chặn, không gửi request | Input có `type="email"`; browser chặn submit; không có request `POST /api/login`; vẫn `/login`. | Error: expect(locator).toHaveAttribute(expected) failed / Locator:  locator('form input').first() / Expected: "email" | `evidence/failures/A-FR02/chromium/23120190_A-FR02-login-A07--bcd0e-t-bị-chặn-không-gửi-request-chromium/test-failed-1.png` |
| A12 | A12 Password không hiển thị plaintext | Input `type="password"`; không có input `type=text` chứa đúng chuỗi password. | Error: expect(locator).toHaveAttribute(expected) failed / Locator:  locator('form input').nth(1) / Expected: "password" | `evidence/failures/A-FR02/chromium/23120190_A-FR02-login-A12-Password-không-hiển-thị-plaintext-chromium/test-failed-1.png` |
| A13 | A13 Đăng nhập đúng reset bộ đếm | Cả hai lần đúng đều vào `/`; lần đúng thứ hai không bị khóa. | Error: expect(page).toHaveURL(expected) failed / Expected pattern: /\/$/ / Received string:  "http://127.0.0.1:5173/login" | `evidence/failures/A-FR02/chromium/23120190_A-FR02-login-A13-Đăng-nhập-đúng-reset-bộ-đếm-chromium/test-failed-1.png` |

### B-FR07

| ID | Test | Kỳ vọng (test design) | Thực tế / lỗi | Ảnh (chromium) |
|---|---|---|---|---|
| B01 | B01 Giỏ trống có message và hình minh họa | Message giỏ trống hiển thị; có `img` hoặc `svg` minh họa; có link `Tiếp tục mua sắm`. | Error: expect(locator).not.toHaveCount(expected) failed / Locator:  locator('main img, main svg') / Expected: not 0 | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B01-G-3dc11-có-message-và-hình-minh-họa-chromium/test-failed-1.png` |
| B02 | B02 Click đầu tiên thêm sản phẩm và có feedback | Nút đổi text `Đã thêm` (hoặc toast/badge); giỏ có 1 dòng sản phẩm. | Error: expect(locator).toBeVisible() failed / Locator: getByRole('button', { name: 'Đã thêm' }).or(getByText(/Đã thêm\|đã được thêm vào giỏ/i)).or(locator('header').getByText('1', { exact: true })).first() / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B02-C-31ec5-hêm-sản-phẩm-và-có-feedback-chromium/test-failed-1.png` |
| B03 | B03 Thêm cùng sản phẩm lần 2 tăng số lượng | Chỉ 1 dòng; số lượng `2`; thành tiền `60,000,000 ₫`. | Error: expect(locator).toHaveCount(expected) failed / Locator:  locator('tbody tr') / Expected: 1 | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B03-T-f40d7-ản-phẩm-lần-2-tăng-số-lượng-chromium/test-failed-1.png` |
| B04 | B04 Nút + tăng số lượng | Số lượng `2`; thành tiền `60,000,000 ₫`; tổng cập nhật; badge `2`. | Error: expect(locator).toBeVisible() failed / Locator: locator('tbody tr').filter({ hasText: 'iPhone 15 Pro Max' }).getByRole('button', { name: '+', exact: true }) / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B04-Nút-tăng-số-lượng-chromium/test-failed-1.png` |
| B05 | B05 Nút - giảm số lượng | Số lượng `1`; thành tiền `30,000,000 ₫`. | Error: expect(locator).toBeVisible() failed / Locator: locator('tbody tr').filter({ hasText: 'iPhone 15 Pro Max' }).getByRole('button', { name: '-', exact: true }) / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B05-Nút---giảm-số-lượng-chromium/test-failed-1.png` |
| B06 | B06 Số lượng không giảm dưới 1 | Số lượng vẫn `1`; nút `-` bị disable hoặc click không đổi; không có dòng quantity 0/âm. | Error: expect(locator).toBeVisible() failed / Locator: locator('tbody tr').filter({ hasText: 'iPhone 15 Pro Max' }).getByRole('button', { name: '-', exact: true }) / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B06-Số-lượng-không-giảm-dưới-1-chromium/test-failed-1.png` |
| B08 | B08 Tổng tiền đúng nhãn Tổng cộng | Nhãn `Tổng cộng`; giá trị `88,000,000 ₫`; không có text `Tổng tạm tính`. | Error: expect(locator).toBeVisible() failed / Locator: getByText('Tổng cộng') / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B08-Tổng-tiền-đúng-nhãn-Tổng-cộng-chromium/test-failed-1.png` |
| B09 | B09 Hủy dialog xóa thì sản phẩm còn | Dialog xuất hiện; sau khi hủy, dòng vẫn còn; tổng không đổi. | Error: expect(received).not.toBeNull() / Received: null | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B09-Hủy-dialog-xóa-thì-sản-phẩm-còn-chromium/test-failed-1.png` |
| B10 | B10 Đồng ý dialog xóa thì sản phẩm mất | Dòng biến mất; giỏ trống; badge về 0/ẩn. | Error: expect(received).not.toBeNull() / Received: null | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B10-Đồng-ý-dialog-xóa-thì-sản-phẩm-mất-chromium/test-failed-1.png` |
| B11 | B11 Nút Tiếp tục mua sắm về trang chủ | URL `/`; trang chủ hiển thị danh sách sản phẩm. | Error: expect(locator).toBeVisible() failed / Locator: getByRole('link', { name: 'Tiếp tục mua sắm' }) / Expected: visible | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B11-Nút-Tiếp-tục-mua-sắm-về-trang-chủ-chromium/test-failed-1.png` |
| B12 | B12 Badge số lượng trên navbar | Badge hiển thị `2` cạnh link Giỏ hàng. | Error: expect(locator).toHaveCount(expected) failed / Locator:  locator('header').getByRole('link', { name: /Giỏ hàng/ }).getByText('2', { exact: true }) / Expected: 1 | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B12-Badge-số-lượng-trên-navbar-chromium/test-failed-1.png` |
| B13 | B13 Quantity 0 âm thập phân bị chặn | Số lượng `< 1` hoặc không nguyên bị chặn/clamp (HTML5 `min/step` hoặc JS); không có dòng quantity 0/âm/thập phân. | Error: expect(received).toBe(expected) // Object.is equality / Expected: true / Received: false | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B13-Quantity-0-âm-thập-phân-bị-chặn-chromium/test-failed-1.png` |
| B14 | B14 Tiêu đề cột đúng SRS | Đúng thứ tự: `Sản phẩm`, `Đơn giá`, `Số lượng`, `Thành tiền`, `Thao tác`. | Error: expect(received).toEqual(expected) // deep equality / - Expected  - 1 / + Received  + 1 | `evidence/failures/B-FR07/chromium/23120190_B-FR07-cart-B14-Tiêu-đề-cột-đúng-SRS-chromium/test-failed-1.png` |

### C-FR14

| ID | Test | Kỳ vọng (test design) | Thực tế / lỗi | Ảnh (chromium) |
|---|---|---|---|---|
| C05 | C05 Tên rỗng không tạo danh mục | Số dòng không đổi; có thông báo lỗi/validation; không xuất hiện dòng trắng. | Error: expect(locator).toBeVisible() failed / Locator: getByText(/không được để trống\|bắt buộc\|vui lòng nhập/i) / Expected: visible | `evidence/failures/C-FR14/chromium/23120190_C-FR14-category-C05-Tên-rỗng-không-tạo-danh-mục-chromium/test-failed-1.png` |
| C06 | C06 Tên toàn khoảng trắng không tạo | Số dòng không đổi; có lỗi; không có dòng tên rỗng. | Error: expect(locator).toBeVisible() failed / Locator: getByText(/không được để trống\|bắt buộc\|vui lòng nhập/i) / Expected: visible | `evidence/failures/C-FR14/chromium/23120190_C-FR14-category-C06-Tên-toàn-khoảng-trắng-không-tạo-chromium/test-failed-1.png` |
| C11 | C11 User token không đọc được dữ liệu admin | Không hiển thị bảng danh mục/dữ liệu admin; app quay về form login hoặc báo lỗi; không lộ users/orders. | Error: expect(received).toBeGreaterThanOrEqual(expected) / Expected: >= 400 / Received:    200 | `evidence/failures/C-FR14/chromium/23120190_C-FR14-category-C-9cf2e-hông-đọc-được-dữ-liệu-admin-chromium/test-failed-1.png` |

## 4. Đối chiếu triage

- Chưa có `docs/execution/<FEATURE>-triage.md` (bước X2 chưa tạo); đối chiếu tạm với `docs/execution/<FEATURE>-debug.md` mục 1.
- Toàn bộ fail khớp kết luận debug: bug FR-02 (bộ đếm +2, khóa 180 giây, `type=text`), FR-06/07 (nuốt click, không merge, thiếu nút +/-, không dialog, nhãn tổng, badge), FR-14/FR-12 (tên rỗng, phân quyền admin).
- Không có fail do selector, timeout hay lỗi cú pháp: 21 pass ổn định ở cả 3 browser, `flaky = 0`.

## 5. Kết luận

- Đủ **9/9** report + JSON; **126 lượt test**, **63 pass / 63 fail**, 0 skip.
- Fail giống nhau ở Chromium/Firefox/WebKit → bằng chứng bug SUT, không phải khác biệt browser.
- Danh sách trên là nguồn cho X5 (bug report + GitHub Issues) và R0 (main report).
