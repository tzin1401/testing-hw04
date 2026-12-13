# C-FR14 – Debug log G3 (Chromium)

- **Ngày:** 2026-12-13
- **Lệnh:** `npx playwright test tests/23120190_C-FR14-category.spec.ts --project=chromium --reporter=line`
- **Kết quả:** 14 test, **11 pass / 3 fail**, thời gian ~36 giây.
- **Môi trường:** backend `:3000`, admin `:5174`, Chromium, `workers: 1`.
- **Nguyên tắc:** không sửa expected, không skip, không xóa category seed.

## 1. Test fail và phân loại

| ID | Kỳ vọng (SRS) | Thực tế | Phân loại |
|---|---|---|---|
| C05 | Tên rỗng bị chặn; số dòng không đổi; có lỗi validation | Tạo danh mục tên rỗng, bảng tăng 1 dòng trắng, không có thông báo lỗi | Bug FR-14 (O12) |
| C06 | Tên toàn khoảng trắng bị chặn (trim) | Tạo danh mục toàn khoảng trắng, bảng tăng 1 dòng | Bug FR-14 (O13) |
| C11 | Token user thường không được đọc dữ liệu admin | User JWT được chấp nhận; Admin UI load và hiển thị 3 danh mục | Bug SEC-03/FR-12 (backend chỉ verify token, không kiểm role) |

## 2. Test pass

C01, C02, C03, C04, C07, C08, C09, C10, C12, C13, C14.

- C01/C02: login admin, tab Danh mục, đúng 3 seed `Điện thoại`, `Laptop`, `Phụ kiện`.
- C03/C04: thêm mới thành công, input reset, dữ liệu còn sau reload.
- C07/C13: observation – SUT cho phép tên trùng và tên dài 100 ký tự, không crash; kết quả ghi vào annotation của test.
- C08/C09/C14: xóa đúng dòng, không ảnh hưởng seed; số dòng tăng/giảm đúng.
- C10: user thường login admin bị alert `Bạn không phải là admin!`, vẫn ở form login.
- C12: React escape HTML; ô tên hiển thị literal, không render `b`/`img`, `window.__xss` undefined.

## 3. Sửa lỗi kỹ thuật trong G3

- `AdminCategoryPage.goto()` chỉ mở trang và chờ body; không chờ form login, vì C11 mở admin bằng token có sẵn.
- C04 sau reload phải mở lại tab `Danh mục` (activeTab reset về dashboard).
- C08 đếm `before` trước khi thêm; sau thêm +1, sau xóa quay lại `before` (không dùng delta -1 trực tiếp).
- C09 chờ dòng A xuất hiện trước khi thêm B, tránh race `setCategoryName("")` của request trước ghi đè input.
- Cleanup: `beforeEach` xóa category rác do test cũ (`QA14_`, tên rỗng/whitespace, payload XSS), `afterEach` xóa mọi ID mới không có trong baseline. Không đụng 3 seed.
- C07/C13 dùng `test.info().annotations` để lưu kết quả observation thay vì biến đổi oracle.

## 4. Screenshot / trace

3 case fail có `test-results/23120190_C-FR14-category-<case>-chromium/test-failed-1.png` + `trace.zip`. Artifact tạm, không commit.

## 5. Kết luận

Spec chạy hết 14 case, không lỗi cú pháp. 3 fail là bug thật (validate tên + phân quyền admin). C07/C13 là observation, không tính oracle chặt. Đủ điều kiện chuyển G4.

## 6. G5 – sau khi fix review (2026-12-13)

Lệnh: `npx playwright test tests/23120190_C-FR14-category.spec.ts --project=chromium --reporter=line`
Kết quả: **11 pass / 3 fail** (C05, C06, C11), ~1,1 phút. Không đổi expected, không skip.

| Finding | Đã làm | Trạng thái |
|---|---|---|
| CF-01 | C10 bỏ oracle text dialog; chấp nhận dialog/inline/redirect, oracle chính là không có heading/bảng admin. Dialog chờ tối đa 5 giây thay vì 30 giây | Fixed |
| CF-02 | C13 bỏ hard assert `toHaveCount(1)`, chỉ ghi annotation độ dài tên và số dòng; oracle còn lại là trang không crash | Fixed |
| CF-03 | C11 chờ response `/api/admin/users` + `/api/admin/orders`, assert status `>= 400`, assert không có heading/sidebar admin, kiểm thêm tab Người dùng/Danh mục nếu SUT vẫn render | Fixed |
| CF-04 | C11 bỏ `if` cho heading/sidebar; các assert bảo mật luôn chạy, chỉ dùng `if` để thu thập thêm evidence | Fixed |
| CF-05 | Vẫn hard-assert 3 dòng seed; official run phải reseed DB (ghi trong review) | Giữ nguyên (Low) |
| CF-06 | C05/C06 nâng timeout chờ bảng từ 5 lên 10 giây | Fixed |

Kết quả mới đáng chú ý:
- C11: `GET /api/admin/users` và `GET /api/admin/orders` trả **200** khi dùng token user thường → fail đúng bug phân quyền SEC/FR-12. Trước G5 test chỉ kiểm bảng danh mục nên bằng chứng yếu hơn.
- C05/C06: SUT vẫn cho tạo danh mục tên rỗng/toàn khoảng trắng → fail đúng bug FR-14.
