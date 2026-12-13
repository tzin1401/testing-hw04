# A-FR02 – Review G4 (audit độc lập)

> Phạm vi: `tests/23120190_A-FR02-login.spec.ts`, `pages/LoginPage.ts`, `data/A-FR02.cases.json`, `docs/test-design/A-FR02.md`, `docs/execution/A-FR02-debug.md`, `eshop-sut/README.md` (FR-02, FR-22, FR-24).
> G4 chỉ đọc và ghi finding; **không sửa code**.

## 1. Kết luận

**CHƯA ĐẠT** để chạy official ngay. Coverage đủ 14/14 và expected không bị hạ theo SUT, nhưng còn **3 finding Medium** về race timeout, luồng A13 và assertion plaintext A12. Sửa xong AF-01..AF-03 là đạt.

## 2. Findings

| ID | Severity | Vấn đề | Bằng chứng (file:line) | Vì sao AI bỏ sót | Cách sửa |
|---|---|---|---|---|---|
| AF-01 | Medium | `loginResponse()` chỉ chờ 2 giây rồi `.catch(() => null)`. Nếu server/UI chậm hơn 2 giây (Firefox/WebKit, CI tải), test đi tiếp trước khi response và state cập nhật → flaky, có thể pass/fail sai. | `tests/23120190_A-FR02-login.spec.ts:8-16`, dùng ở `:50-58`, `:115-117` | Ưu tiên test chạy nhanh, đặt timeout ngắn để case không treo; chưa thử với 3 browser. | Bỏ timeout 2 giây và `.catch`; await response với timeout mặc định, hoặc bỏ hẳn wait response và dựa vào web-first assertion trên UI. |
| AF-02 | Medium | A13 đang đăng nhập thành công nhưng dùng `page.goto('/login')` để đăng nhập lại, không đi qua logout. Reload làm mất state SPA; luồng không còn là "đăng nhập liên tiếp" như người dùng thật, và không kiểm tra token/session sau logout. | `tests/23120190_A-FR02-login.spec.ts:189-193` | Tái dùng `goto` cho nhanh, bỏ qua việc logout là một phần của hành vi đăng nhập. | Sau lần đúng đầu, bấm nút `Thoát` trong header rồi mới login lại; hoặc giữ nguyên trang login và thực hiện chuỗi 2 sai → đúng → 2 sai → đúng mà không reload. Thêm assert token bị xóa sau logout. |
| AF-03 | Medium | A12 kiểm plaintext bằng `page.getByText(password)`. Giá trị nằm trong `input.value` không phải text node, nên assertion này luôn pass kể cả khi mật khẩu hiện rõ trong ô. Chỉ assertion `type=password` mới bắt được bug. | `tests/23120190_A-FR02-login.spec.ts:173-175` | Hiểu sai phạm vi của `getByText`; tưởng nó đọc được value của input. | Giữ `toHaveAttribute('type','password')` làm oracle chính; thêm kiểm tra không có input `type=text` chứa password, và coi `getByText` chỉ là kiểm tra phụ. |
| AF-04 | Low | A06 chờ đúng 31 giây cho khóa 30 giây, chỉ dư 1 giây. Trên máy chậm, request thứ 3 có thể được ghi nhận muộn hơn mốc bắt đầu chờ → flaky. | `tests/23120190_A-FR02-login.spec.ts:95`; `docs/test-design/A-FR02.md:13` | Bám đúng con số 31 giây trong test design, chưa tính độ trễ ghi DB. | Tăng lên 33 giây, hoặc poll đăng nhập lại trong tối đa 40 giây thay vì `waitForTimeout` một lần. |
| AF-05 | Low | A12 hardcode `'password'` thay vì đọc `expected.fieldType` từ JSON, làm mất tính data-driven của case. | `tests/23120190_A-FR02-login.spec.ts:173`; `data/A-FR02.cases.json` (A12 `fieldType`) | Viết nhanh theo hành vi quan sát, không để ý field đã có trong data. | Dùng `String(expected.fieldType)`. |
| AF-06 | Low | Tài khoản tạo qua API (`registerUser`) không được dọn; mỗi lần chạy thêm 10+ user vào DB, lâu dài làm nhiễu dashboard/admin và dữ liệu demo. | `tests/23120190_A-FR02-login.spec.ts:32-34`; `helpers/api.ts` | Chỉ quan tâm email unique để tránh khóa, chưa nghĩ tới dọn dữ liệu. | Thêm cleanup user test qua API admin trong `afterAll`, hoặc chấp nhận và ghi rõ official run phải reseed DB trước khi chạy. |

## 3. Checklist audit

| Mục | Kết quả | Ghi chú |
|---|---|---|
| Coverage | PASS | 14/14 case, đủ A-R01..A-R12; không thiếu case thiết kế. |
| Selector | PASS (có rủi ro) | `form input` theo thứ tự vì label không gắn `htmlFor`; đã comment lý do. Nếu form đổi thứ tự, 2 input sẽ lệch; chấp nhận được với SUT cố định. |
| Assertion | FAIL một phần | Đủ 5 pattern (url/text/count/value/soft); AF-03 làm assertion plaintext không có giá trị. |
| Wait / race | FAIL | AF-01 timeout 2 giây; AF-04 biên 31 giây. A06 dùng `waitForTimeout` đúng ngoại lệ cho phép. |
| Data-driven | PASS một phần | Không hardcode input; AF-05 hardcode `fieldType`. |
| Expected theo SRS | PASS | Không sửa expected, không skip; 5 fail giữ nguyên làm evidence. |
| Browser | PASS cấu hình | Config có Chromium/Firefox/WebKit; G3 mới chạy Chromium, G6 sẽ chạy đủ. |
| Isolation / cleanup | PASS một phần | Context mới mỗi test, localStorage sạch; AF-06 không dọn user. |

## 4. Việc cần làm ở G5

1. AF-01: bỏ timeout ngắn/catch null trong `loginResponse`.
2. AF-02: A13 logout thật trước khi login lại, thêm assert token bị xóa.
3. AF-03: thay assertion plaintext bằng kiểm tra DOM input + giữ `type=password`.
4. AF-04/AF-05/AF-06: xử lý nếu còn thời gian; không bắt buộc để chạy official.

## 5. Xác nhận

- Không sửa spec/page object/data trong G4.
- Không tạo/sửa `reports/`.
- Finding chỉ dựa trên file đã đọc và SRS, không suy đoán hành vi chưa kiểm chứng.
