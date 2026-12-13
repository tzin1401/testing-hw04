# C-FR14 – Review G4 (audit độc lập)

> Phạm vi: `tests/23120190_C-FR14-category.spec.ts`, `pages/AdminCategoryPage.ts`, `data/C-FR14.cases.json`, `docs/test-design/C-FR14.md`, `docs/execution/C-FR14-debug.md`, `eshop-sut/README.md` (FR-12, FR-14, FR-22, SEC-02..04).
> G4 chỉ đọc và ghi finding; **không sửa code**.

## 1. Kết luận

**CHƯA ĐẠT**. Coverage 14/14, cleanup và isolation tốt, nhưng có **2 finding High**: C10 lấy alert text từ recon làm oracle thay vì SRS, và C13 là observation nhưng lại hard-assert. Ngoài ra C11 chưa kiểm dữ liệu users/orders bị lộ. Cần sửa trước official.

## 2. Findings

| ID | Severity | Vấn đề | Bằng chứng (file:line) | Vì sao AI bỏ sót | Cách sửa |
|---|---|---|---|---|---|
| CF-01 | High | C10 bắt buộc phải có native dialog đúng text `Bạn không phải là admin!`. SRS FR-12 chỉ yêu cầu Admin-only, không quy định cách từ chối. Một SUT đúng nhưng hiển thị lỗi inline hoặc redirect sẽ làm test treo 30 giây rồi fail oan. Text này lấy từ recon, không phải SRS. | `tests/23120190_C-FR14-category.spec.ts:193-204`; SRS FR-12 `eshop-sut/README.md:174-180` | Lấy hành vi quan sát của SUT làm oracle, quên đối chiếu SRS. | Chấp nhận 1 trong 3: dialog, lỗi inline, hoặc vẫn ở form login. Oracle chính: không có heading/table admin và không vào được dữ liệu admin. Bắt dialog bằng `Promise.race` với timeout ngắn, không chờ 30 giây. |
| CF-02 | High | C13 được thiết kế là **observation** (SRS không giới hạn độ dài), nhưng dùng `expect(matching).toHaveCount(1)` hard. Nếu SUT giới hạn/truncate tên 100 ký tự — điều SRS không cấm — test fail như bug thật. | `tests/23120190_C-FR14-category.spec.ts:242-255`; `docs/test-design/C-FR14.md:22` | Đánh dấu observation nhưng vẫn muốn chắc chắn có dòng để chụp evidence. | Đổi sang `expect.soft` + annotation ghi rõ lưu/không lưu, độ dài thực tế; oracle chỉ là "không crash". |
| CF-03 | Medium | C11 chỉ kiểm bảng danh mục, không kiểm users/orders. SUT gọi `/api/admin/users` và `/api/admin/orders` ngay khi có token; dashboard hiển thị doanh thu/số đơn, tab Người dùng hiển thị email user. Nếu user token được chấp nhận, test vẫn có thể pass khi bảng danh mục rỗng dù dữ liệu admin đã bị lộ. | `tests/23120190_C-FR14-category.spec.ts:207-225`; `eshop-sut/frontend-admin/src/App.jsx:41-52` | Chỉ tập trung tab Danh mục, bỏ qua dữ liệu dashboard đã tải trước đó. | Assert response `/api/admin/users` và `/api/admin/orders` là 401/403; assert DOM không chứa email user/seed order; kiểm `localStorage.adminToken` bị xóa. |
| CF-04 | Medium | C11 đặt kiểm tra bảng danh mục trong `if (sidebarItem('Danh mục').isVisible())`. Nếu selector đổi hoặc UI không render sidebar, assertion bảo mật bị bỏ qua im lặng; test có thể pass chỉ nhờ nút Login. | `tests/23120190_C-FR14-category.spec.ts:221-224` | Dùng `if` để tránh fail khi selector không tồn tại, vô tình tạo đường pass. | Bỏ điều kiện: assert sidebar/heading admin phải `toHaveCount(0)`; nếu UI lạ thì fail và xem lại selector. |
| CF-05 | Low | C01/C02 hard-assert đúng 3 dòng. Nếu DB có category ngoài seed (người dùng tạo tay), test fail dù CRUD đúng. | `tests/23120190_C-FR14-category.spec.ts:80,88` | Giả định DB luôn seed sạch. | Giữ 3 seed là oracle chính; thêm bước reseed DB trong official run hoặc assert seed names thay vì tổng số dòng tuyệt đối. |
| CF-06 | Low | C05/C06 chỉ chờ 5 giây cho `fetchData()` sau khi thêm. Trên máy chậm, bảng cập nhật muộn hơn 5 giây → false fail. | `tests/23120190_C-FR14-category.spec.ts:128-130` | Chọn timeout ngắn để test nhanh. | Dùng timeout mặc định 10 giây hoặc `expect.poll` trên số dòng. |

## 3. Checklist audit

| Mục | Kết quả | Ghi chú |
|---|---|---|
| Coverage | PASS | 14/14: add/view/delete, empty, whitespace, duplicate observation, access control, XSS, reload, invariant. |
| Selector | PASS | Placeholder, role button, sidebar `li`, row theo tên; không phụ thuộc `nth-child` cho row. |
| Assertion | FAIL một phần | Đủ pattern (text/count/value/soft/poll); CF-01 sai oracle, CF-02 hard observation, CF-03 thiếu dữ liệu nhạy cảm. |
| Wait / race | PASS một phần | Không `waitForTimeout`; CF-06 biên 5 giây. |
| Data-driven | PASS | Input/expected lấy JSON; C05/C06 dùng đúng data; không hardcode tên category. |
| Expected theo SRS | FAIL một phần | CF-01 lấy text từ recon; CF-02 biến observation thành oracle. Các case khác giữ SRS. |
| Browser | RỦI RO | Native dialog C10 và `addInitScript` C11 cần chạy lại trên Firefox/WebKit ở G6. |
| Isolation / cleanup | PASS | `beforeEach` dọn rác test cũ, `afterEach` xóa ID mới qua API; không xóa seed; context mới mỗi test. |

## 4. Việc cần làm ở G5

1. CF-01: bỏ oracle alert text; chấp nhận dialog/inline/redirect, oracle là không vào được admin.
2. CF-02: C13 chuyển hard assert thành soft + annotation.
3. CF-03: thêm kiểm tra users/orders qua response + DOM.
4. CF-04: bỏ `if`, assert sidebar/heading admin luôn vắng mặt.
5. CF-05/CF-06: xử lý nếu còn thời gian; official run phải reseed DB.

## 5. Xác nhận

- Không sửa spec/page object/data trong G4.
- Không tạo/sửa `reports/`.
- 3 fail hiện tại (C05, C06, C11) vẫn giữ làm evidence; không hạ expected.
