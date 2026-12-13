# C-FR14 – Test Design: Quản lý danh mục (Admin)

> Feature C – Admin (`http://localhost:5174`). Nguồn expected: `eshop-sut/README.md` FR-12, FR-14, FR-21, FR-22, SEC-02, SEC-03, SEC-04. Không lấy expected từ code/DB.
> Số case: **14 automated** (12 case có oracle chặt + 2 case observation). Ngày thiết kế: 2026-12-13.

## 1. Requirement traceability

| ID | Yêu cầu | Expected | Nguồn | Mơ hồ / giả định |
|---|---|---|---|---|
| C-R01 | Admin UI chỉ cho role admin | Admin login được; user thường bị chặn | FR-12 | — |
| C-R02 | Xem danh sách danh mục | Bảng có ID + tên; đủ danh mục seed | FR-14 | SRS không quy định thứ tự cột, dùng thứ tự UI hiện tại |
| C-R03 | Thêm danh mục | Tên hợp lệ xuất hiện trong danh sách | FR-14 | — |
| C-R04 | Danh mục mới được lưu | Reload vẫn còn | FR-14 (hệ quả của "thêm") | SRS không nói rõ persistence nhưng CRUD hàm ý lưu DB |
| C-R05 | Tên bắt buộc | Tên rỗng không tạo, có lỗi | FR-14 | Text lỗi không được quy định |
| C-R06 | Không nhận tên toàn khoảng trắng | Trim rồi rỗng → không tạo | FR-14 | **GIẢ ĐỊNH:** khoảng trắng được coi là rỗng |
| C-R07 | Tên trùng | SRS không cấm → ghi observation | FR-14 | Không kết luận bug nếu cho phép trùng |
| C-R08 | Xóa danh mục | Danh mục biến mất khỏi danh sách | FR-14 | Không yêu cầu dialog xác nhận |
| C-R09 | Xóa đúng danh mục | Các danh mục khác không đổi | FR-14 | — |
| C-R10 | User thường không vào Admin UI | Bị cảnh báo, không thấy dashboard | FR-12 | — |
| C-R11 | User token không đọc được dữ liệu admin | Admin UI không hiển thị dữ liệu; quay về login | FR-12, SEC-03 | Test bằng cách đặt user JWT vào `adminToken` |
| C-R12 | Hiển thị an toàn | Tên chứa HTML/special char hiển thị literal, không render/execute | SEC-04 | — |
| C-R13 | Tên dài | SRS không giới hạn → observation | FR-14 | **GIẢ ĐỊNH:** tên 100 ký tự được lưu và hiển thị đầy đủ |
| C-R14 | Thêm/xóa không ảnh hưởng dữ liệu khác | Tổng số dòng +1 khi thêm, -1 khi xóa; seed còn nguyên | FR-14 | — |

## 2. Test cases

> Mỗi test dùng tên unique `QA14_<runId>_<case>`. `afterEach` dọn các category bắt đầu bằng `QA14_<runId>_` qua API admin để không để rác lại DB.

### C01 – Positive – Admin login và mở tab Danh mục
- **Requirement:** C-R01, C-R02
- **Mục đích:** Smoke test luồng vào trang quản lý.
- **Precondition:** Chưa đăng nhập admin.
- **Data:** `admin@eshop.com / Admin123!`.
- **Steps:** Mở admin → nhập email/password → `Login` → click tab `Danh mục`.
- **Expected UI:** Heading `Quản lý Danh mục`; bảng danh mục hiển thị; không có alert lỗi.
- **Assertion pattern:** `toBeVisible`, `toContainText`, `toHaveCount`.
- **Automatable:** Có.

### C02 – Positive – Danh sách seed hiển thị ID + tên
- **Requirement:** C-R02
- **Mục đích:** Kiểm dữ liệu danh mục hiển thị đúng cấu trúc.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** 3 danh mục seed: Điện thoại, Laptop, Phụ kiện.
- **Steps:** Đọc các dòng trong `tbody`.
- **Expected UI:** Có đúng 3 dòng; mỗi dòng có `#<id>` và tên tương ứng; không dòng trắng.
- **Assertion pattern:** `toHaveCount(3)`, `toContainText` cho từng tên seed, `expect(names).toHaveLength(3)`.
- **Automatable:** Có.

### C03 – Positive – Thêm danh mục hợp lệ
- **Requirement:** C-R03
- **Mục đích:** Kiểm chức năng thêm.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = QA14_<runId>_C03`.
- **Steps:** Nhập tên → click `Thêm mới`.
- **Expected UI:** Số dòng +1; tên mới xuất hiện; input được xóa trắng.
- **Assertion pattern:** `toHaveCount(before+1)`, `toContainText(name)`, `toHaveValue('')`.
- **Automatable:** Có.

### C04 – Positive – Danh mục mới còn sau reload
- **Requirement:** C-R04
- **Mục đích:** Kiểm dữ liệu được lưu, không chỉ state tạm.
- **Precondition:** Đã thêm category C04.
- **Data:** `categoryName = QA14_<runId>_C04`.
- **Steps:** Reload trang admin → mở lại tab Danh mục.
- **Expected UI:** Category C04 vẫn hiển thị; không cần thêm lại.
- **Assertion pattern:** `toContainText(name)`, `toHaveCount`.
- **Automatable:** Có.

### C05 – Negative – Tên rỗng không tạo danh mục
- **Requirement:** C-R05
- **Mục đích:** Kiểm validation bắt buộc.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = ''`.
- **Steps:** Để trống input → click `Thêm mới`.
- **Expected UI:** Số dòng không đổi; có thông báo lỗi/validation; không xuất hiện dòng trắng.
- **Assertion pattern:** `toHaveCount(before)`, `toBeVisible` cho lỗi, `expect(emptyRows).toBe(0)`.
- **Automatable:** Có.

### C06 – Negative – Tên toàn khoảng trắng không tạo
- **Requirement:** C-R06
- **Mục đích:** Kiểm trim trước validate.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = '   '`.
- **Steps:** Nhập 3 khoảng trắng → `Thêm mới`.
- **Expected UI:** Số dòng không đổi; có lỗi; không có dòng tên rỗng.
- **Assertion pattern:** `toHaveCount(before)`, `toBeVisible`.
- **Automatable:** Có.
- **Ghi chú:** Đây là giả định trim; nếu SUT cho phép, ghi nhận là bug theo FR-14.

### C07 – Observation – Tên trùng
- **Requirement:** C-R07
- **Mục đích:** Ghi nhận hành vi khi tên đã tồn tại; SRS không cấm.
- **Precondition:** Đã có category C07.
- **Data:** thêm lại đúng tên C07.
- **Steps:** Nhập lại tên → `Thêm mới`.
- **Expected UI:** Không crash; hoặc cho phép 2 dòng, hoặc báo lỗi. Ghi kết quả vào annotation.
- **Assertion pattern:** `toBeVisible` heading; `expect(count).toBeGreaterThanOrEqual(1)`; annotation.
- **Automatable:** Có (observation, không tính oracle chặt).

### C08 – Positive – Xóa danh mục được chọn
- **Requirement:** C-R08
- **Mục đích:** Kiểm chức năng xóa.
- **Precondition:** Đã thêm category C08.
- **Data:** `categoryName = QA14_<runId>_C08`.
- **Steps:** Tìm dòng chứa tên → click `Xóa` của đúng dòng.
- **Expected UI:** Dòng biến mất; các dòng khác còn.
- **Assertion pattern:** `toHaveCount(0)` cho dòng đó; `toHaveCount(before-1)`.
- **Automatable:** Có.

### C09 – Positive – Xóa chỉ ảnh hưởng danh mục được chọn
- **Requirement:** C-R09
- **Mục đích:** Kiểm không xóa nhầm dòng khác.
- **Precondition:** Đã thêm A và B.
- **Data:** A = `QA14_<runId>_C09A`, B = `QA14_<runId>_C09B`.
- **Steps:** Xóa A → kiểm B và seed.
- **Expected UI:** A mất; B còn; 3 seed còn; tổng giảm đúng 1.
- **Assertion pattern:** `toContainText(B)`, `not.toContainText(A)`, `toHaveCount`.
- **Automatable:** Có.

### C10 – Negative – User thường không vào được Admin UI
- **Requirement:** C-R01, C-R10
- **Mục đích:** Kiểm phân quyền ở màn hình login admin.
- **Precondition:** Chưa đăng nhập admin.
- **Data:** `test@eshop.com / Test1234!`.
- **Steps:** Mở admin → nhập user thường → `Login`.
- **Expected UI:** Alert `Bạn không phải là admin!`; vẫn ở form login; không thấy heading `Quản lý Danh mục`.
- **Assertion pattern:** `page.waitForEvent('dialog')`, `toBeVisible` login button, `toHaveCount(0)` heading.
- **Automatable:** Có.

### C11 – Security – User token không đọc được dữ liệu admin
- **Requirement:** C-R11, FR-12, SEC-03
- **Mục đích:** Mô phỏng user gán JWT của mình vào `adminToken` rồi vào route admin trực tiếp.
- **Precondition:** Có token user qua API login.
- **Data:** token của `test@eshop.com`.
- **Steps:** `addInitScript` set `localStorage.adminToken = userToken` → mở admin → đợi UI ổn định.
- **Expected UI:** Không hiển thị bảng danh mục/dữ liệu admin; app quay về form login hoặc báo lỗi; không lộ users/orders.
- **Assertion pattern:** `toHaveCount(0)` heading `Quản lý Danh mục`; `toBeVisible` nút `Login`; `not.toContainText('admin@eshop.com')`.
- **Automatable:** Có.
- **Ghi chú:** Nếu API admin chỉ kiểm token mà không kiểm role, test fail → bug SEC-03.

### C12 – Security – Tên chứa HTML/special char hiển thị an toàn
- **Requirement:** C-R12, SEC-04
- **Mục đích:** Kiểm escaping, không render HTML.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = '<b>QA14</b><img src=x onerror="window.__xss=1">'`.
- **Steps:** Thêm category → tìm dòng → kiểm DOM và biến `window.__xss`.
- **Expected UI:** Ô tên hiển thị đúng literal; không có phần tử `b`/`img` bên trong ô; `window.__xss` undefined; không alert.
- **Assertion pattern:** `toHaveText(name)`, `toHaveCount(0)` cho `td b, td img`, `expect(await page.evaluate(...)).toBeUndefined()`.
- **Automatable:** Có.
- **Ghi chú:** Payload trơ, không gây hại; chỉ kiểm escaping.

### C13 – Observation – Tên dài
- **Requirement:** C-R13
- **Mục đích:** Ghi nhận hành vi với tên 100 ký tự; SRS không giới hạn.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = 'QA14_' + 'X'.repeat(95)` (100 ký tự).
- **Steps:** Thêm → kiểm hiển thị.
- **Expected UI (giả định):** Lưu và hiển thị đầy đủ; không crash. Ghi nhận nếu bị cắt/ lỗi.
- **Assertion pattern:** `toContainText(name)`, `toBeVisible`.
- **Automatable:** Có (observation).

### C14 – Positive – Thêm/xóa giữ nguyên dữ liệu khác
- **Requirement:** C-R14
- **Mục đích:** Kiểm tính nhất quán của danh sách.
- **Precondition:** Đã login admin, tab Danh mục.
- **Data:** `categoryName = QA14_<runId>_C14`.
- **Steps:** Đếm N → thêm → đếm N+1 → xóa → đếm N; kiểm 3 seed.
- **Expected UI:** Số dòng đúng từng bước; 3 seed luôn còn; không nhân bản dòng.
- **Assertion pattern:** `expect.poll(count)`, `toContainText` cho 3 seed.
- **Automatable:** Có.

## 3. Data-driven schema

File: `data/C-FR14.cases.json`.

| Field | Kiểu | Ví dụ | Dùng cho |
|---|---|---|---|
| `caseId` | string | `"C03"` | Mapping test |
| `role` | `"admin" \| "user"` | `"admin"` | Tài khoản đăng nhập |
| `categoryName` | string | `"QA14_{runId}_C03"` | Tên thêm/xóa |
| `categoryNameB` | string | `"QA14_{runId}_C09B"` | Case nhiều category |
| `action` | string | `"add" \| "delete" \| "reload" \| "login-user" \| "inject-token"` | Hành động |
| `expectedCountDelta` | number | `1` | Chênh lệch số dòng |
| `expectedVisible` | string[] | `["Điện thoại","Laptop","Phụ kiện"]` | Dữ liệu phải còn |
| `expectedError` | boolean | `true` | Có lỗi validation |
| `expectedUrl` | string | `"http://localhost:5174/"` | URL admin |
| `tokenSource` | string | `"api-login-user"` | Case C11 |
| `cleanup` | boolean | `true` | afterEach xóa category QA14 |

`{runId}` sinh mỗi lần chạy để tránh trùng tên.

## 4. Assertion pattern coverage

| Pattern | Case |
|---|---|
| `toHaveCount` | C01, C02, C05, C06, C08, C09, C10, C11, C12, C14 |
| `toContainText` / `not.toContainText` | C01, C02, C03, C04, C08, C09, C11, C13, C14 |
| `toHaveText` | C12 |
| `toBeVisible` | C01, C05, C06, C07, C10, C11, C13 |
| `toHaveValue` | C03 |
| `expect(array).toHaveLength` | C02 |
| `expect.poll` | C14 |
| Dialog event | C10 |
| DOM/XSS evaluate | C12 |

## 5. Ghi chú AI

- **SRS chỉ yêu cầu Thêm/Xem/Xóa**, không có Sửa → không test sửa.
- **Không yêu cầu dialog xác nhận khi xóa category** → không đưa vào test, tránh bịa bug.
- **Tên trùng và tên dài:** SRS im lặng → chỉ observation, không kết luận bug. Nếu SUT cho phép trùng, ghi nhận; nếu lỗi, cũng ghi nhận.
- **Whitespace-only:** dựa trên giả định trim; ghi rõ trong test. Nếu muốn tuyệt đối bám chữ SRS, có thể hạ C06 xuống observation, nhưng như vậy chỉ còn 11 oracle chặt — không đủ 12. Giữ C06 là bug candidate có giả định.
- **C11 (direct route):** không phải test API thuần; mô phỏng user gán token vào `adminToken` rồi mở UI. Expected theo FR-12/SEC-03: không được thấy dữ liệu admin.
- **Case không automate được:** kiểm tra màu sắc/nhãn `*` của form admin không thuộc FR-14; bỏ qua.
- **Cleanup:** dùng API admin trong `afterEach` để xóa các category prefix `QA14_<runId>_`; không xóa seed. Nếu cleanup fail, ghi cảnh báo, không che test fail.

## 6. Thứ tự chạy đề xuất

`C01 → C02 → C10 → C11 → C03 → C04 → C05 → C06 → C07 → C08 → C09 → C14 → C12 → C13`

- C10/C11 kiểm phân quyền trước, tránh phụ thuộc dữ liệu category.
- C12 (HTML) và C13 (tên dài) xếp cuối để dễ cô lập lỗi hiển thị.
- `afterEach` luôn dọn prefix `QA14_<runId>_`, kể cả khi test fail.
