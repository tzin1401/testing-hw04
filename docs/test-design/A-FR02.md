# A-FR02 – Test Design: Đăng nhập & Khóa tài khoản

> Feature A – Web (`http://localhost:5173`). Nguồn expected: `eshop-sut/README.md` FR-02, FR-22, FR-24, SEC-01..SEC-07. Không lấy expected từ code/DB.
> Số case: **14 automated**. Ngày thiết kế: 2026-12-13.

## 1. Requirement traceability

| ID | Yêu cầu | Expected | Nguồn | Mơ hồ / giả định |
|---|---|---|---|---|
| A-R01 | Đăng nhập đúng email + mật khẩu | Trả JWT, lưu client, chuyển về trang chủ, header hiển thị người dùng | FR-02 | — |
| A-R02 | Mỗi lần sai tăng bộ đếm đúng 1 | Sau 1–2 lần sai liên tiếp chưa khóa; lần sai thứ 3 mới khóa | FR-02 | Bộ đếm không hiển thị trên UI → kiểm gián tiếp qua ngưỡng khóa |
| A-R03 | Sai từ 3 lần liên tiếp → khóa 30 giây | Lần sai thứ 3 kích hoạt khóa; đúng trong thời gian khóa bị từ chối | FR-02 | "30 giây" là môi trường demo; chờ 31 giây để chắc hết hạn |
| A-R04 | Hết 30 giây → đăng nhập lại được | Sau >30 giây, đúng mật khẩu thành công | FR-02 | Chờ thật 31 giây; case chậm |
| A-R05 | Email dùng `type="email"` | Browser chặn email sai format trước khi gửi request | FR-02, FR-22 | HTML5 validation khác nhau giữa browser |
| A-R06 | Trường bắt buộc | Email/password rỗng bị chặn, không gửi request | FR-22 | SRS không nói rõ thông báo lỗi từng trường |
| A-R07 | Không lộ tài khoản | Sai mật khẩu và email không tồn tại cho cùng thông báo chung | FR-02 | Thông báo cụ thể không được SRS quy định |
| A-R08 | Mật khẩu không hiển thị plaintext | Input mật khẩu `type="password"` | FR-22 | — |
| A-R09 | Token gửi kèm request xác thực | Header `Authorization: Bearer <token>` | FR-02 | — |
| A-R10 | Khóa là "liên tiếp" | Đăng nhập đúng reset bộ đếm | FR-02 | Chữ "liên tiếp" ngụ ý reset; ghi giả định |
| A-R11 | Thông báo khóa phù hợp, không lộ nguyên nhân | Có thông báo lỗi chung, không nói sai mật khẩu/email không tồn tại | FR-02 | "Phù hợp" là định tính |
| A-R12 | Feedback sau submit | Có lỗi hiển thị trên form, không im lặng | FR-24 | — |

## 2. Test cases

### A01 – Positive – Đăng nhập thành công
- **Requirement:** A-R01, A-R09
- **Mục đích:** Xác nhận luồng đăng nhập chuẩn trả token và chuyển trang.
- **Precondition:** Tài khoản QA mới tạo qua API; chưa đăng nhập.
- **Data:** `email = qa.login.<runId>.a01@eshop.com`, `password = Qa1234!x`.
- **Steps:** Mở `/login` → nhập email/password → bấm `Sign In`.
- **Expected UI:** URL `/`; header có `Chào, QA Login`; `localStorage.token` là chuỗi JWT 3 phần.
- **Assertion pattern:** `toHaveURL`, `toContainText`, `expect(token.split('.')).toHaveLength(3)`.
- **Automatable:** Có.

### A02 – Negative – Sai mật khẩu 1 lần chưa khóa
- **Requirement:** A-R02, A-R12
- **Mục đích:** Chứng minh lần sai đầu không khóa tài khoản.
- **Precondition:** Tài khoản QA mới.
- **Data:** `wrongAttempts = 1`, sau đó đăng nhập đúng.
- **Steps:** Sai mật khẩu 1 lần → thấy lỗi → nhập lại đúng → submit.
- **Expected UI:** Sau lần sai: vẫn `/login`, lỗi hiển thị. Sau lần đúng: URL `/`, header `Chào`.
- **Assertion pattern:** `toHaveURL`, `toBeVisible`, `toContainText`.
- **Automatable:** Có.

### A03 – Negative – Sai mật khẩu 2 lần vẫn chưa khóa
- **Requirement:** A-R02
- **Mục đích:** Bắt lỗi bộ đếm tăng sai (ví dụ +2) khiến khóa sớm.
- **Precondition:** Tài khoản QA mới.
- **Data:** `wrongAttempts = 2`.
- **Steps:** Sai 2 lần → đăng nhập đúng ngay.
- **Expected UI:** Lần đúng thứ 3 phải thành công; URL `/`; không có thông báo khóa.
- **Assertion pattern:** `toHaveURL`, `not.toContainText('khóa')`, `toContainText('Chào')`.
- **Automatable:** Có.

### A04 – Negative – Sai lần thứ 3 khóa tài khoản
- **Requirement:** A-R02, A-R03
- **Mục đích:** Xác nhận ngưỡng khóa đúng lần thứ 3.
- **Precondition:** Tài khoản QA mới.
- **Data:** `wrongAttempts = 3`, sau đó đúng mật khẩu.
- **Steps:** Sai 3 lần → nhập đúng ngay → submit.
- **Expected UI:** Lần sai thứ 3 có lỗi; lần đúng bị từ chối, vẫn `/login`, có thông báo lỗi.
- **Assertion pattern:** `toHaveURL`, `toBeVisible`, `toContainText`.
- **Automatable:** Có.

### A05 – Negative – Đúng mật khẩu trong lúc khóa bị từ chối
- **Requirement:** A-R03
- **Mục đích:** Tách riêng hành vi khóa: đúng mật khẩu vẫn không vào được.
- **Precondition:** Tài khoản QA mới, đã khóa bằng 3 lần sai.
- **Data:** đúng `password`.
- **Steps:** Gửi đúng mật khẩu ngay sau khi khóa.
- **Expected UI:** Không chuyển trang; URL `/login`; lỗi hiển thị; header không có `Chào`.
- **Assertion pattern:** `toHaveURL`, `toBeVisible`, `not.toContainText('Chào')`.
- **Automatable:** Có.

### A06 – Edge – Hết 30 giây đăng nhập lại thành công
- **Requirement:** A-R04
- **Mục đích:** Xác nhận khóa có thời hạn 30 giây, không phải vĩnh viễn.
- **Precondition:** Tài khoản QA mới, đã khóa bằng 3 lần sai.
- **Data:** `waitMs = 31000`, đúng mật khẩu.
- **Steps:** Khóa → chờ 31 giây → đăng nhập đúng.
- **Expected UI:** URL `/`; header `Chào`; không còn lỗi khóa.
- **Assertion pattern:** `toHaveURL`, `toContainText`.
- **Automatable:** Có (chậm, timeout test 60 giây).
- **Ghi chú:** Chờ 31 giây là bắt buộc để kiểm đúng mốc 30 giây; không dùng cách reset DB.

### A07 – Negative – Email sai format bị chặn
- **Requirement:** A-R05
- **Mục đích:** Kiểm `type=email` + HTML5 validation.
- **Precondition:** Không.
- **Data:** `email = abc`, `password = Qa1234!x`.
- **Steps:** Nhập email sai format → bấm `Sign In` → đợi 500ms.
- **Expected UI:** Input có `type="email"`; browser chặn submit; không có request `POST /api/login`; vẫn `/login`.
- **Assertion pattern:** `toHaveAttribute('type','email')`, `expect(loginRequests).toBe(0)`, `toHaveURL`.
- **Automatable:** Có.

### A08 – Negative – Email rỗng bị chặn
- **Requirement:** A-R06
- **Mục đích:** Kiểm validation trường bắt buộc.
- **Precondition:** Không.
- **Data:** `email = ''`, `password` hợp lệ.
- **Steps:** Để trống email → submit.
- **Expected UI:** Không gửi request; input ở trạng thái `valueMissing`; vẫn `/login`.
- **Assertion pattern:** `expect(loginRequests).toBe(0)`, `evaluate(el => el.validity.valueMissing) === true`.
- **Automatable:** Có.

### A09 – Negative – Password rỗng bị chặn
- **Requirement:** A-R06
- **Mục đích:** Kiểm validation trường bắt buộc.
- **Precondition:** Không.
- **Data:** `email` hợp lệ, `password = ''`.
- **Steps:** Để trống password → submit.
- **Expected UI:** Không gửi request; input `valueMissing`; vẫn `/login`.
- **Assertion pattern:** `expect(loginRequests).toBe(0)`, `evaluate(el => el.validity.valueMissing) === true`.
- **Automatable:** Có.

### A10 – Negative – Email không tồn tại trả lỗi chung
- **Requirement:** A-R07
- **Mục đích:** Không cho phép dò tài khoản qua thông báo.
- **Precondition:** Không.
- **Data:** `email = qa.nonexistent.<runId>@eshop.com`, password bất kỳ.
- **Steps:** Nhập email không tồn tại → submit.
- **Expected UI:** Ở `/login`; lỗi hiển thị; text không chứa `không tồn tại`, `sai mật khẩu`, `not found`.
- **Assertion pattern:** `toBeVisible`, `not.toContainText('không tồn tại')`, `not.toContainText('sai mật khẩu')`.
- **Automatable:** Có.

### A11 – Security – Sai mật khẩu và email không tồn tại cùng thông báo
- **Requirement:** A-R07
- **Mục đích:** So sánh trực tiếp hai lỗi để phát hiện enumeration.
- **Precondition:** Tài khoản QA mới.
- **Data:** một lần sai password; một email không tồn tại.
- **Steps:** Ghi text lỗi của sai password → ghi text lỗi của email không tồn tại → so sánh.
- **Expected UI:** Hai text giống nhau; không lộ tài khoản tồn tại hay không.
- **Assertion pattern:** `expect(messageWrong).toBe(messageUnknown)`.
- **Automatable:** Có.

### A12 – UI/Security – Password không hiển thị plaintext
- **Requirement:** A-R08
- **Mục đích:** Kiểm trường password được che.
- **Precondition:** Không.
- **Data:** `password = Qa1234!x`.
- **Steps:** Nhập password → kiểm `type` và `value` của input trong DOM.
- **Expected UI:** Input `type="password"`; không có input `type=text` chứa đúng chuỗi password.
- **Assertion pattern:** `toHaveAttribute('type','password')`; `evaluateAll` đọc `input.value`; `getByText(password)` chỉ là kiểm tra phụ (không đọc được value).
- **Automatable:** Có.

### A13 – Edge – Đăng nhập đúng reset bộ đếm
- **Requirement:** A-R10
- **Mục đích:** Kiểm "liên tiếp": sau thành công, 2 lần sai tiếp theo không được khóa.
- **Precondition:** Tài khoản QA mới.
- **Data:** 2 sai → đúng → 2 sai → đúng.
- **Steps:** Thực hiện chuỗi trên trong cùng context.
- **Expected UI:** Cả hai lần đúng đều vào `/`; lần đúng thứ hai không bị khóa.
- **Assertion pattern:** `toHaveURL` (2 lần), `toContainText`, `not.toContainText('khóa')`.
- **Automatable:** Có.
- **Ghi chú:** Nếu SUT không reset bộ đếm, lần đúng thứ hai sẽ bị chặn → fail.

### A14 – Positive – Token được lưu và gửi trong header
- **Requirement:** A-R01, A-R09
- **Mục đích:** Kiểm JWT thực sự được dùng cho request xác thực.
- **Precondition:** Tài khoản QA mới.
- **Data:** đúng email/password.
- **Steps:** Đăng nhập → bắt request `/api/users/me` → đọc header.
- **Expected UI:** `localStorage.token` tồn tại; request có `Authorization: Bearer <token>`.
- **Assertion pattern:** `expect(authHeader).toBe('Bearer ' + token)`, `expect(token.split('.')).toHaveLength(3)`.
- **Automatable:** Có.

## 3. Data-driven schema

File: `data/A-FR02.cases.json`.

| Field | Kiểu | Ví dụ | Dùng cho |
|---|---|---|---|
| `caseId` | string | `"A01"` | Tên test / mapping |
| `accountMode` | `"fresh" \| "none"` | `"fresh"` | Có tạo tài khoản QA trước test không |
| `email` | string | `"qa.login.{runId}.a01@eshop.com"` | Input email |
| `password` | string | `"Qa1234!x"` | Mật khẩu đúng |
| `wrongPassword` | string | `"Wrong123!"` | Mật khẩu sai |
| `wrongAttempts` | number | `3` | Số lần sai trước khi kiểm |
| `waitMs` | number | `31000` | Chờ hết khóa |
| `expectedUrl` | string/regex | `"/"` | Assert URL |
| `expectedMessage` | string | `"Đăng nhập thất bại"` | Text lỗi mong đợi |
| `forbiddenTexts` | string[] | `["không tồn tại","sai mật khẩu"]` | Chống lộ thông tin |
| `expectedFieldType` | string | `"email"` / `"password"` | Assert attribute |
| `expectLoginRequest` | boolean | `false` | Case validation phải chặn request |

`{runId}` sinh một lần cho mỗi lần chạy để email unique, không hardcode email trùng.

## 4. Assertion pattern coverage

| Pattern | Case |
|---|---|
| `toHaveURL` | A01, A02, A03, A04, A05, A06, A07, A13 |
| `toContainText` / `not.toContainText` | A02, A03, A05, A06, A10, A11, A13 |
| `toBeVisible` | A02, A04, A05, A10 |
| `toHaveAttribute` | A07, A12 |
| `toHaveCount` | A12 |
| `expect(...).toBe(...)` / `toHaveLength` | A01, A08, A09, A11, A14 |
| Request interception | A07, A08, A09, A14 |

## 5. Ghi chú AI

- **Không automate trực tiếp bộ đếm:** UI không hiển thị `login_attempts`; chỉ kiểm được qua ngưỡng khóa và reset sau thành công. Không đọc DB/API nội bộ để lấy expected.
- **Thời gian khóa 30 giây:** A06 phải chờ thật 31 giây; nếu chạy 9 lượt sẽ tốn ~5 phút. Chấp nhận vì đây là yêu cầu cốt lõi.
- **Thông báo lỗi:** SRS không quy định text chính xác; chỉ assert có lỗi + không lộ thông tin. Không assert theo text quan sát từ SUT.
- **HTML5 validation:** A07–A09 phụ thuộc browser; phải chạy cả 3 browser. Nếu SUT dùng `type=text`, request sẽ được gửi → fail đúng.
- **Tài khoản test:** Mỗi case khóa dùng tài khoản mới tạo qua API để không ảnh hưởng `test@eshop.com`. Việc tạo tài khoản là setup, không phải test FR-01.
- **Case không automate được:** không có case bắt buộc nào phải bỏ. Kiểm tra màu sắc/nhãn `*` của form không nằm trong phạm vi FR-02 nên không đưa vào.

## 6. Thứ tự chạy đề xuất

`A01 → A02 → A03 → A04 → A05 → A07 → A08 → A09 → A10 → A11 → A12 → A13 → A14 → A06`

- A06 xếp cuối vì chờ 31 giây.
- A02–A06, A13 dùng tài khoản mới riêng; không dùng chung để tránh khóa chéo.
- A07–A09 không cần tài khoản, chạy sau các case login để dễ đọc report.
