# Recon – HW04 Automation Testing

> Bước G0. Mục đích: chốt baseline SUT, route, selector, dữ liệu seed và điểm dễ flaky trước khi thiết kế test.
> **Không dùng tài liệu này làm oracle.** Expected chỉ lấy từ `eshop-sut/README.md` (SRS). Hành vi quan sát được ghi riêng ở mục 6.

## 1. Môi trường

| Thành phần | Giá trị |
|---|---|
| Ngày khảo sát | 2026-12-12 |
| OS | Ubuntu 26.04.1 LTS |
| Node | v22.22.1 |
| npm | 9.2.0 |
| Playwright | 1.66.0 (`@playwright/test`) |
| Trình duyệt | Chromium 1259, Firefox 1586, WebKit 2405 |
| SUT baseline | `85af3ba875c88283615e22cb108f13e2fccaf0e9` (copy từ HW02; code 3 phân hệ web không sửa) |
| Backend | `http://localhost:3000` |
| Web | `http://localhost:5173` |
| Admin | `http://localhost:5174` |

### Lệnh chạy SUT

```bash
# Seed lại DB (idempotent – tạo lại schema + dữ liệu mẫu)
cd eshop-sut/backend && node database.js

# 3 server
cd eshop-sut/backend && node server.js
cd eshop-sut/frontend-web && npm run dev -- --host 127.0.0.1 --port 5173
cd eshop-sut/frontend-admin && npm run dev -- --host 127.0.0.1 --port 5174
```

Kiểm tra nhanh:

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/api/products
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5173
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5174
```

### Ghi chú WebKit trên máy này

WebKit thiếu 5 thư viện host (`libevent-2.1.so.7`, `libavif.so.16`, `libgav1.so.2`, `libhidapi-hidraw.so.0`, `libmanette-0.2.so.0`). Đã tải `.deb` và copy vào bundle Playwright:

```text
~/.cache/ms-playwright/webkit-2405/minibrowser-wpe/sys/lib/
```

Sau đó WebKit chạy được. Nếu cài lại browser, phải làm lại bước này hoặc cài `libevent-2.1-7t64 libavif16 libmanette-0.2-0 libgav1-2 libhidapi-hidraw0` bằng quyền root.

## 2. Tài khoản và dữ liệu seed

| Loại | Giá trị |
|---|---|
| Admin | `admin@eshop.com` / `Admin123!` |
| User | `test@eshop.com` / `Test1234!` |
| Sản phẩm | 5 sản phẩm, ID 1–5 |
| Danh mục | 3 danh mục: 1 Điện thoại, 2 Laptop, 3 Phụ kiện |

Sản phẩm dùng cho test giỏ hàng:

| ID | Tên | Giá |
|---|---|---|
| 1 | iPhone 15 Pro Max | 30.000.000 ₫ |
| 2 | Samsung Galaxy S24 Ultra | 28.000.000 ₫ |
| 3 | MacBook Pro M3 | 45.000.000 ₫ |
| 4 | Tai nghe AirPods Pro 2 | 6.000.000 ₫ |
| 5 | Bàn phím cơ Keychron Q1 | 4.000.000 ₫ |

## 3. A-FR02 – Đăng nhập & khóa tài khoản

### Route

| Route | Ghi chú |
|---|---|
| `/login` | Form đăng nhập web |
| `/` | Sau đăng nhập thành công, header đổi thành `Chào, <tên>` + `Thoát` |
| `/register` | Form đăng ký (dùng để tạo tài khoản phụ cho test khóa) |

### Selector ổn định

| Thành phần | Selector đề xuất |
|---|---|
| Input email | `page.locator('form input').nth(0)` — label "Username" **không** gắn với input (`htmlFor`/wrap đều không có) nên `getByLabel` trả 0 |
| Input mật khẩu | `page.locator('form input').nth(1)` — cùng lý do, không dùng `getByLabel` |
| Nút đăng nhập | `getByRole('button', { name: 'Sign In' })` |
| Lỗi đăng nhập | `getByText('Đăng nhập thất bại. Vui lòng kiểm tra lại.')` |
| Trạng thái đã đăng nhập | `header` chứa `Chào,` và nút `Thoát` |
| Đăng xuất | `getByRole('button', { name: 'Thoát' })` (không phải link) |

### Dữ liệu cho test

- Tài khoản hợp lệ: `test@eshop.com / Test1234!`.
- Tài khoản sai mật khẩu: `test@eshop.com / Wrong123!`.
- Email không tồn tại: `khongton_tai_<timestamp>@eshop.com`.
- Tài khoản riêng cho test khóa: đăng ký mới qua UI/API trong `beforeEach`, không dùng `test@eshop.com` để tránh ảnh hưởng test khác.

### Điểm dễ flaky / lưu ý

- Khóa tài khoản lưu trong DB, **không tự hết khi đổi browser/context**. Phải reset DB hoặc dùng tài khoản mới cho mỗi test khóa.
- Sau khi bị khóa, đăng nhập đúng vẫn bị từ chối đến khi hết hạn.
- Form login không có `type="email"`; selector theo `type` sẽ sai.
- Header có `dangerouslySetInnerHTML` cho tên user – không liên quan test FR-02 nhưng cần biết khi assert text.
- Test đăng xuất phải dùng đúng nút trong header, không xóa localStorage trực tiếp (trừ khi test hành vi token).

## 4. B-FR07 – Giỏ hàng

### Route

| Route | Ghi chú |
|---|---|
| `/product/:id` | Trang chi tiết, nút `Thêm vào giỏ hàng`, input `Số lượng` |
| `/cart` | Trang giỏ hàng |
| `/checkout` | Chỉ dùng để kiểm tra điều hướng; không thuộc FR-07 |

### Selector ổn định

| Thành phần | Selector đề xuất |
|---|---|
| Nút thêm | `getByRole('button', { name: 'Thêm vào giỏ hàng' })` |
| Phản hồi sau thêm | Nút đổi text `Đã thêm` trong ~2 giây |
| Input số lượng | `input[type="number"]` — label "Số lượng:" không gắn với input nên `getByLabel` trả 0 |
| Link giỏ hàng | `header.getByRole('link', { name: 'Giỏ hàng' })` |
| Bảng giỏ hàng | `page.locator('tbody tr')` |
| Tên sản phẩm trong giỏ | `tbody tr td:nth-child(1)` |
| Số lượng trong giỏ | `tbody tr td:nth-child(3)` |
| Thành tiền | `tbody tr td:nth-child(4)` |
| Nút xóa | `getByRole('button', { name: 'Xóa' })` |
| Tổng tiền | text `Tổng tạm tính:` (SRS yêu cầu `Tổng cộng`) |
| Giỏ trống | text `Giỏ hàng của bạn đang trống` + link `Tiếp tục mua sắm` |
| Nút mua tiếp | link `← Mua tiếp` |

### Điểm dễ flaky / lưu ý

- **Giỏ hàng chỉ nằm trong React state (memory), không persist.** `page.goto('/cart')` hoặc reload sẽ làm mất giỏ. Phải điều hướng bằng link trong app (`getByRole('link', { name: 'Giỏ hàng' }).click()`).
- **Click đầu tiên bị nuốt** (`clickCount === 0` → return). Test hợp lệ phải click 2 lần hoặc chấp nhận đây là bug FR-06 (phản hồi trực quan sau khi bấm).
- `addToCart` luôn `setCart([...cart, item])` → cùng sản phẩm tạo nhiều dòng, không tăng số lượng.
- Không có nút +/- trong giỏ.
- Xóa không có dialog xác nhận.
- Giỏ trống không có hình minh họa.
- Sau khi thêm, chuyển trang bằng link header; nếu dùng `page.goto` sẽ mất dữ liệu.
- Số tiền format `toLocaleString()` + `₫`; assert theo text đã format, không so số thô.

## 5. C-FR14 – Quản lý danh mục (Admin)

### Route

| Route | Ghi chú |
|---|---|
| `http://localhost:5174/` | Form login admin (placeholder `Email`, `Password`; nút `Login`) |
| Tab `Danh mục` | Menu là `<li>` trong header, không phải `<button>`/`<nav>` |
| Tab `Sản phẩm`, `Mã Giảm Giá`, `Đơn hàng`, `Người dùng` | Các tab khác, không thuộc FR-14 |

### Selector ổn định

| Thành phần | Selector đề xuất |
|---|---|
| Input email | `getByPlaceholder('Email')` |
| Input password | `getByPlaceholder('Password')` |
| Nút login | `getByRole('button', { name: 'Login' })` |
| Tab danh mục | `getByText('Danh mục', { exact: true })` (click vào `<li>`) |
| Heading | `getByRole('heading', { name: 'Quản lý Danh mục' })` |
| Input tên mới | `getByPlaceholder('Tên danh mục mới')` |
| Nút thêm | `getByRole('button', { name: 'Thêm mới' })` |
| Bảng | `tbody tr`, cột 1 = `#id`, cột 2 = tên, cột 3 = nút `Xóa` |
| Nút xóa | `getByRole('button', { name: 'Xóa' })` |

### Dữ liệu cho test

- Danh mục seed: 3 dòng.
- Tên danh mục test phải unique: `QA_<feature>_<timestamp>`.
- Test tạo danh mục phải xóa đúng danh mục mình tạo trong `finally`/`afterEach`, không xóa seed.
- Không dùng tên rỗng/whitespace làm dữ liệu "hợp lệ"; đó là case negative.

### Điểm dễ flaky / lưu ý

- `fetchData()` gọi 5 API song song; sau khi thêm/xóa phải chờ bảng cập nhật (web-first assertion trên số dòng hoặc text), không `waitForTimeout` dài.
- Bảng không có virtualization; số dòng nhỏ.
- Sau login admin, token lưu ở `localStorage.adminToken`; mỗi test nên login lại hoặc dùng context mới.
- User thường login admin UI bị `alert("Bạn không phải là admin!")`; cần bắt dialog nếu test.
- API `POST/DELETE /api/categories` chỉ kiểm tra token tồn tại, không kiểm tra role (SEC-03). Phạm vi FR-14 của bài chỉ test qua UI/route admin, không kết luận API nếu không có test riêng.

## 6. Hành vi quan sát được trong recon (chưa phải oracle)

> Đây là ghi chú để thiết kế test và triage, **không dùng để sửa expected**. Expected vẫn lấy từ SRS.

| # | Feature | Quan sát | Đối chiếu SRS |
|---|---|---|---|
| O1 | A-FR02 | Login email input có `type="text"` | FR-02 yêu cầu `type="email"` |
| O2 | A-FR02 | Sai mật khẩu: `login_attempts` tăng 2 mỗi lần | FR-02 yêu cầu tăng đúng 1 |
| O3 | A-FR02 | Sai lần 2 đã đặt khóa; request lần 3 trả 403; khóa 180 giây | FR-02: sai từ 3 lần, khóa 30 giây |
| O4 | A-FR02 | Đăng nhập đúng sau khi khóa vẫn 403 đến hết hạn | Phù hợp "tạm khóa", nhưng thời hạn sai O3 |
| O5 | B-FR07 | Click "Thêm vào giỏ hàng" lần đầu không có phản hồi, không thêm | FR-06 yêu cầu phản hồi sau khi bấm |
| O6 | B-FR07 | Thêm cùng sản phẩm 2 lần tạo 2 dòng, không tăng số lượng | FR-07 yêu cầu tăng số lượng |
| O7 | B-FR07 | Giỏ không có nút +/- | FR-07 yêu cầu nút +/- |
| O8 | B-FR07 | Xóa sản phẩm ngay, không có dialog xác nhận | FR-07 yêu cầu dialog |
| O9 | B-FR07 | Nhãn là "Tổng tạm tính", không phải "Tổng cộng" | FR-07 yêu cầu "Tổng cộng" |
| O10 | B-FR07 | Giỏ trống chỉ có text + link, không có hình minh họa | FR-07 yêu cầu hình minh họa |
| O11 | B-FR07 | Nút quay lại ghi "← Mua tiếp" | FR-07 yêu cầu nút "Tiếp tục mua sắm" |
| O12 | C-FR14 | Submit form rỗng tạo danh mục tên rỗng; bảng hiện dòng trắng | FR-14 yêu cầu tên bắt buộc, không được trống |
| O13 | C-FR14 | Submit toàn khoảng trắng cũng tạo danh mục | FR-14 yêu cầu không được để trống |
| O14 | C-FR14 | Xóa danh mục ngay, không có dialog xác nhận | FR-14 không yêu cầu dialog; không tính bug |
| O15 | C-FR14 | User thường không có token admin; admin UI chặn bằng alert role | Phù hợp SEC-03 ở mức UI |

Ảnh recon: `docs/recon/web-home.png`, `web-login.png`, `web-product-1.png`, `web-cart-empty.png`, `admin-login.png`, `admin-categories.png`.

## 7. Kết luận cho bước thiết kế

1. A-FR02 cần tài khoản riêng cho test khóa và reset DB giữa các lần chạy; không dùng chung `test@eshop.com` cho case sai mật khẩu.
2. B-FR07 phải điều hướng SPA, không reload; mỗi test bắt đầu với giỏ rỗng; click 2 lần nếu muốn thêm thành công (và có case riêng cho click đầu).
3. C-FR14 phải dọn danh mục tự tạo; assert theo text unique; không phụ thuộc số dòng tuyệt đối nếu test chạy song song.
4. Toàn suite nên chạy tuần tự (`workers: 1`) vì SUT dùng DB và state chung, tránh flaky.
