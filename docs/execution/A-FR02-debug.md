# A-FR02 – Debug log G3 (Chromium)

- **Ngày:** 2026-12-13
- **Lệnh:** `npx playwright test tests/23120190_A-FR02-login.spec.ts --project=chromium --reporter=line`
- **Kết quả:** 14 test, **9 pass / 5 fail**, thời gian ~1,6 phút.
- **Môi trường:** backend `:3000`, web `:5173`, Chromium, `workers: 1`.
- **Nguyên tắc:** không sửa expected, không skip, không nới assertion để test pass.

## 1. Test fail và phân loại

| ID | Kỳ vọng (SRS) | Thực tế | Phân loại |
|---|---|---|---|
| A03 | Sai 2 lần chưa khóa; đăng nhập đúng phải vào `/` | Sau 2 lần sai, mật khẩu đúng bị từ chối; tài khoản đã bị khóa | Bug FR-02 (bộ đếm tăng 2/lần – O2, O3) |
| A06 | Khóa 30 giây; sau 31 giây đăng nhập lại thành công | Vẫn bị khóa sau 31 giây (SUT khóa 180 giây) | Bug FR-02 (thời hạn khóa – O3) |
| A07 | Input `type=email`; email `abc` bị browser chặn, không gửi request | Input `type=text`; form vẫn gửi `POST /api/login` | Bug FR-02/FR-22 (O1) |
| A12 | Input mật khẩu `type=password`, không lộ plaintext | Cả hai input đều `type=text`, mật khẩu hiển thị dạng plaintext | Bug bảo mật FR-22 |
| A13 | 2 sai → đúng → 2 sai → đúng, cả hai lần đúng đều thành công | Lần đúng đầu tiên sau 2 lần sai đã bị khóa | Bug FR-02 (không reset bộ đếm – O2) |

## 2. Test pass

A01, A02, A04, A05, A08, A09, A10, A11, A14.

- A01/A14: token lưu `localStorage.token`, JWT 3 phần, header `Authorization: Bearer <token>` đúng.
- A04/A05: khóa tài khoản chặn mật khẩu đúng (hành vi khóa đúng một phần, thời hạn sai ở A06).
- A08/A09: `required` + `valueMissing` chặn submit khi để trống.
- A10/A11: thông báo lỗi chung, không lộ email tồn tại hay không.

## 3. Sửa lỗi kỹ thuật trong G3

- Thêm `loginResponse()` để chờ `POST /api/login` kết thúc, tránh đọc lỗi cũ.
- A06 đặt `test.setTimeout(60_000)` vì phải chờ thật 31 giây.
- Mỗi case khóa dùng tài khoản mới đăng ký qua API (`registerUser`) để không ảnh hưởng case khác.
- Không dùng `getByLabel` (label không gắn `htmlFor`), dùng thứ tự input trong form theo `docs/recon.md`.

## 4. Screenshot / trace

Playwright ghi `test-results/23120190_A-FR02-login-<case>-chromium/test-failed-1.png` và `trace.zip` cho 5 case fail. Đây là artifact tạm, không commit; screenshot chính thức sẽ được chụp lại khi sinh viên chạy `scripts/run_official.sh`.

## 5. Kết luận

Spec chạy hết 14 case, không lỗi cú pháp, không lỗi selector. 5 fail đều là bug thật của SUT, có đối chiếu SRS; đủ điều kiện chuyển sang G4 (audit độc lập).

## 6. G5 – sau khi fix review (2026-12-13)

Lệnh: `npx playwright test tests/23120190_A-FR02-login.spec.ts --project=chromium --reporter=line`
Kết quả: **9 pass / 5 fail** (A03, A06, A07, A12, A13), ~1,5 phút. Không đổi expected, không skip.

| Finding | Đã làm | Trạng thái |
|---|---|---|
| AF-01 | `loginResponse` bỏ timeout 2 giây + `.catch(null)`, chờ mặc định 10 giây; A07/A08/A09 không chờ response vì browser phải chặn submit | Fixed |
| AF-02 | Thêm `LoginPage.logout()` (bấm `Thoát`, assert token `localStorage` bị xóa); A13 logout thật rồi mới đăng nhập lại, thêm assert header `Chào, QA Login` | Fixed |
| AF-03 | A12 đọc `input.value` bằng `evaluateAll`, assert không có input `type=text` chứa mật khẩu; `getByText` chỉ còn là kiểm tra phụ | Fixed |
| AF-04 | A06 chờ `waitMs + 2000` (33 giây) thay vì đúng 31 giây | Fixed |
| AF-05 | A12 dùng `expected.fieldType` thay vì hardcode `'password'` | Fixed |
| AF-06 | Chưa dọn user tạo qua API; official run phải reseed DB trước khi chạy | Giữ nguyên (Low) |

Ghi chú A13: test dừng ở lần đúng đầu tiên sau 2 lần sai vì SUT khóa ngay (bộ đếm +2/lần, ngưỡng `>=3`, khóa 180 giây). Đây là bug FR-02 thật, không phải lỗi test; nhánh logout chưa chạy được trên SUT này nhưng vẫn giữ trong spec để kiểm khi SUT sửa.
