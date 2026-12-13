# B-FR07 – Test Design: Giỏ hàng

> Feature B – Web (`http://localhost:5173`). Nguồn expected: `eshop-sut/README.md` FR-05, FR-06, FR-07, FR-21, FR-23, FR-24. Không lấy expected từ code/DB.
> Số case: **14 automated**. Ngày thiết kế: 2026-12-13.

## 1. Requirement traceability

| ID | Yêu cầu | Expected | Nguồn | Mơ hồ / giả định |
|---|---|---|---|---|
| B-R01 | Giỏ trống có thông báo + hình minh họa | Empty state có message rõ ràng và `img`/`svg` minh họa | FR-07, FR-24 | SRS không quy định text/loại ảnh cụ thể |
| B-R02 | Bảng giỏ đủ cột | `Sản phẩm`, `Đơn giá`, `Số lượng` (có +/-), `Thành tiền`, `Thao tác` | FR-07 | Tên cột phải đúng như SRS |
| B-R03 | Thêm 1 sản phẩm | Có đúng 1 dòng, đúng tên, đơn giá, số lượng | FR-07 | — |
| B-R04 | Thêm cùng sản phẩm lần 2 | Tăng số lượng, không tạo dòng mới | FR-07 | — |
| B-R05 | Nút +/- chỉnh số lượng | `+` tăng 1, `-` giảm 1; thành tiền/tổng cập nhật | FR-07 | — |
| B-R06 | Số lượng tối thiểu 1 | Không giảm xuống 0/âm | FR-07, FR-06 | SRS không nói nút `-` bị disable hay clamp |
| B-R07 | Thành tiền từng dòng | `đơn giá × số lượng`, format tiền Việt | FR-07, FR-21 | — |
| B-R08 | Tổng tiền đúng nhãn | Nhãn **"Tổng cộng"**, giá trị = tổng các dòng | FR-07 | Không chấp nhận "Tổng tạm tính" |
| B-R09 | Xóa có dialog xác nhận | Bấm Xóa → dialog; hủy thì item còn; đồng ý thì item mất | FR-07, FR-24 | SRS không quy định text dialog |
| B-R10 | Nút tiếp tục mua sắm | Nút **"Tiếp tục mua sắm"** đưa về trang chủ | FR-07 | Text phải đúng SRS |
| B-R11 | Badge số lượng trên navbar | Link Giỏ hàng hiển thị tổng quantity | FR-23 | SRS không nói ẩn badge khi 0 |
| B-R12 | Feedback sau khi thêm | Có phản hồi trực quan ngay sau click | FR-24 | Toast/badge/nút đổi text đều hợp lệ |
| B-R13 | Quantity hợp lệ | Chỉ số nguyên dương ≥1; 0/âm/thập phân bị chặn | FR-06 | Cách chặn: `min/step` hoặc clamp |
| B-R14 | Định dạng tiền | Ký hiệu `₫`, phân cách hàng nghìn | FR-21 | — |

## 2. Test cases

> Helper setup: `addProductUntilAdded(page, productId, quantity)` click nút thêm tối đa 2 lần cho đến khi có feedback, vì SUT hiện nuốt click đầu. **B02 kiểm riêng click đầu**, các case khác dùng helper để cô lập yêu cầu cần test. Helper phải chờ nút trở lại text `Thêm vào giỏ hàng` trước lần thêm kế tiếp, tránh nhầm feedback cũ của lần trước là thành công.

### B01 – Positive – Giỏ trống có message + hình minh họa
- **Requirement:** B-R01
- **Mục đích:** Kiểm empty state đúng yêu cầu.
- **Precondition:** Context mới, giỏ rỗng.
- **Data:** không.
- **Steps:** Mở `/cart`.
- **Expected UI:** Message giỏ trống hiển thị; có `img` hoặc `svg` minh họa; có link `Tiếp tục mua sắm`.
- **Assertion pattern:** `toBeVisible`, `toHaveCount`, `toContainText`.
- **Automatable:** Có.

### B02 – Positive – Click đầu tiên thêm sản phẩm và có feedback
- **Requirement:** B-R03, B-R12
- **Mục đích:** Kiểm click đầu có tác dụng và phản hồi trực quan.
- **Precondition:** Context mới; đang ở `/product/1`.
- **Data:** `productId = 1`, `quantity = 1`.
- **Steps:** Click `Thêm vào giỏ hàng` **đúng 1 lần**.
- **Expected UI:** Nút đổi text `Đã thêm` (hoặc toast/badge); giỏ có 1 dòng sản phẩm.
- **Assertion pattern:** `toContainText('Đã thêm')` hoặc `toBeVisible` toast; `toHaveCount(1)`.
- **Automatable:** Có.

### B03 – Positive – Thêm cùng sản phẩm lần 2 tăng số lượng
- **Requirement:** B-R04
- **Mục đích:** Kiểm merge dòng, không nhân đôi dòng.
- **Precondition:** Context mới.
- **Data:** `productId = 1`, thêm 2 lần, `quantity = 1` mỗi lần.
- **Steps:** Thêm lần 1 (helper) → thêm lần 2 (helper) → mở giỏ.
- **Expected UI:** Chỉ 1 dòng; số lượng `2`; thành tiền `60,000,000 ₫`.
- **Assertion pattern:** `toHaveCount(1)`, `toHaveText('2')`, `toContainText('60,000,000')`.
- **Automatable:** Có.

### B04 – Positive – Nút + tăng số lượng
- **Requirement:** B-R05
- **Mục đích:** Kiểm điều khiển tăng quantity trong giỏ.
- **Precondition:** Giỏ có sản phẩm 1, quantity 1.
- **Data:** `productId = 1`, `quantity = 1`.
- **Steps:** Mở giỏ → click nút `+` của dòng.
- **Expected UI:** Số lượng `2`; thành tiền `60,000,000 ₫`; tổng cập nhật; badge `2`.
- **Assertion pattern:** `toHaveText('2')`, `toContainText`, `expect.poll` cho tổng.
- **Automatable:** Có.

### B05 – Positive – Nút - giảm số lượng
- **Requirement:** B-R05
- **Mục đích:** Kiểm điều khiển giảm quantity.
- **Precondition:** Giỏ có sản phẩm 1, quantity 2 (thêm với quantity 2).
- **Data:** `productId = 1`, `quantity = 2`.
- **Steps:** Mở giỏ → click nút `-`.
- **Expected UI:** Số lượng `1`; thành tiền `30,000,000 ₫`.
- **Assertion pattern:** `toHaveText('1')`, `toContainText('30,000,000')`.
- **Automatable:** Có.

### B06 – Edge – Số lượng không giảm dưới 1
- **Requirement:** B-R06
- **Mục đích:** Kiểm biên dưới của quantity.
- **Precondition:** Giỏ có sản phẩm 1, quantity 1.
- **Data:** `productId = 1`, `quantity = 1`.
- **Steps:** Click nút `-` khi quantity đang 1.
- **Expected UI:** Số lượng vẫn `1`; nút `-` bị disable hoặc click không đổi; không có dòng quantity 0/âm.
- **Assertion pattern:** `toHaveText('1')`, `toBeDisabled` (nếu disable), `toHaveCount(1)`.
- **Automatable:** Có.

### B07 – Positive – Thành tiền từng dòng = giá × số lượng
- **Requirement:** B-R07, B-R14
- **Mục đích:** Kiểm phép tính dòng.
- **Precondition:** Context mới.
- **Data:** `productId = 3` (45,000,000 ₫), `quantity = 3`.
- **Steps:** Thêm sản phẩm với quantity 3 → mở giỏ.
- **Expected UI:** Dòng hiển thị `135,000,000 ₫`; đơn giá `45,000,000 ₫`.
- **Assertion pattern:** `toContainText('135,000,000 ₫')`, `toContainText('45,000,000 ₫')`.
- **Automatable:** Có.

### B08 – Positive – Tổng tiền đúng nhãn "Tổng cộng"
- **Requirement:** B-R08
- **Mục đích:** Kiểm nhãn tổng và phép cộng nhiều dòng.
- **Precondition:** Context mới.
- **Data:** product 1 × 2 (60,000,000) + product 2 × 1 (28,000,000) = 88,000,000 ₫.
- **Steps:** Thêm 2 sản phẩm → mở giỏ.
- **Expected UI:** Nhãn `Tổng cộng`; giá trị `88,000,000 ₫`; không có text `Tổng tạm tính`.
- **Assertion pattern:** `toContainText('Tổng cộng')`, `not.toContainText('Tổng tạm tính')`, `toContainText('88,000,000')`.
- **Automatable:** Có.

### B09 – Negative – Hủy dialog xóa thì sản phẩm còn
- **Requirement:** B-R09
- **Mục đích:** Kiểm dialog xác nhận trước khi xóa.
- **Precondition:** Giỏ có 1 sản phẩm.
- **Data:** `productId = 1`.
- **Steps:** Click `Xóa` → chờ dialog → bấm Cancel/Dismiss.
- **Expected UI:** Dialog xuất hiện; sau khi hủy, dòng vẫn còn; tổng không đổi.
- **Assertion pattern:** `page.waitForEvent('dialog')`, `toHaveCount(1)`, `toContainText`.
- **Automatable:** Có.

### B10 – Positive – Đồng ý dialog xóa thì sản phẩm mất
- **Requirement:** B-R09
- **Mục đích:** Kiểm xóa thật sau khi xác nhận.
- **Precondition:** Giỏ có 1 sản phẩm.
- **Data:** `productId = 1`.
- **Steps:** Click `Xóa` → accept dialog.
- **Expected UI:** Dòng biến mất; giỏ trống; badge về 0/ẩn.
- **Assertion pattern:** `toHaveCount(0)`, `toContainText('trống')`.
- **Automatable:** Có.

### B11 – Positive – Nút "Tiếp tục mua sắm" về trang chủ
- **Requirement:** B-R10
- **Mục đích:** Kiểm điều hướng và text nút.
- **Precondition:** Giỏ có 1 sản phẩm.
- **Data:** `productId = 1`.
- **Steps:** Click link/nút `Tiếp tục mua sắm`.
- **Expected UI:** URL `/`; trang chủ hiển thị danh sách sản phẩm.
- **Assertion pattern:** `toHaveURL('/')`, `toBeVisible`.
- **Automatable:** Có.

### B12 – Positive – Badge số lượng trên navbar
- **Requirement:** B-R11
- **Mục đích:** Kiểm badge cập nhật theo giỏ.
- **Precondition:** Context mới.
- **Data:** product 1, quantity 2.
- **Steps:** Thêm sản phẩm quantity 2 → quan sát link `Giỏ hàng`.
- **Expected UI:** Badge hiển thị `2` cạnh link Giỏ hàng.
- **Assertion pattern:** `toContainText('2')` trên link; `toHaveCount(1)` cho badge.
- **Automatable:** Có.

### B13 – Negative – Quantity 0/âm/thập phân bị chặn
- **Requirement:** B-R13
- **Mục đích:** Kiểm validation số lượng ở trang chi tiết.
- **Precondition:** Ở `/product/1`.
- **Data:** các giá trị `0`, `-1`, `1.5`.
- **Steps:** Với từng giá trị: fill input → click thêm → kiểm giỏ.
- **Expected UI:** Số lượng `< 1` hoặc không nguyên bị chặn/clamp (HTML5 `min/step` **hoặc** JS); không có dòng quantity 0/âm/thập phân.
- **Assertion pattern:** đọc `validity.valid` của input; `expect.soft(quantities.every(v => Number.isInteger(v) && v >= 1)).toBe(true)`.
- **GIẢ ĐỊNH:** SRS FR-06 chỉ yêu cầu “số nguyên dương, tối thiểu 1”, không quy định cách chặn, nên không dùng `min/step` làm oracle cứng.
- **Automatable:** Có.

### B14 – Positive – Tiêu đề cột đúng SRS
- **Requirement:** B-R02
- **Mục đích:** Kiểm cấu trúc bảng giỏ.
- **Precondition:** Giỏ có 1 sản phẩm.
- **Data:** `productId = 1`.
- **Steps:** Mở giỏ → đọc `thead th`.
- **Expected UI:** Đúng thứ tự: `Sản phẩm`, `Đơn giá`, `Số lượng`, `Thành tiền`, `Thao tác`.
- **Assertion pattern:** `expect(headers).toEqual([...])`, `toHaveCount(5)`.
- **Automatable:** Có.

## 3. Data-driven schema

File: `data/B-FR07.cases.json`.

| Field | Kiểu | Ví dụ | Dùng cho |
|---|---|---|---|
| `caseId` | string | `"B03"` | Mapping test |
| `productId` | number | `1` | Sản phẩm thêm vào giỏ |
| `productName` | string | `"iPhone 15 Pro Max"` | Assert tên dòng |
| `unitPrice` | number | `30000000` | Tính thành tiền |
| `quantity` | number | `2` | Số lượng khi thêm |
| `setupAddClicks` | number | `2` | Số click helper cho setup (tối đa 2) |
| `action` | string | `"add" \| "plus" \| "minus" \| "remove-cancel" \| "remove-confirm" \| "continue"` | Hành động chính |
| `expectedRowCount` | number | `1` | Số dòng mong đợi |
| `expectedQuantity` | number | `2` | Số lượng mong đợi |
| `expectedLineTotal` | string | `"60,000,000 ₫"` | Thành tiền |
| `expectedTotal` | string | `"88,000,000 ₫"` | Tổng cộng |
| `expectedLabel` | string | `"Tổng cộng"` | Nhãn tổng |
| `expectedBadge` | string | `"2"` | Badge navbar |
| `expectedUrl` | string | `"/"` | Điều hướng |
| `invalidQuantities` | number[] | `[0, -1, 1.5]` | Case B13 |

## 4. Assertion pattern coverage

| Pattern | Case |
|---|---|
| `toHaveURL` | B11 |
| `toContainText` / `not.toContainText` | B01, B02, B03, B04, B05, B07, B08, B10, B12 |
| `toHaveText` | B03, B04, B05, B06 |
| `toHaveCount` | B01, B02, B03, B06, B09, B10, B12, B14 |
| `toBeVisible` / `toBeDisabled` | B01, B02, B06 |
| `toHaveAttribute` | B13 |
| `expect.poll` | B04, B13 |
| Dialog event | B09, B10 |
| `expect(array).toEqual` | B14 |

## 5. Ghi chú AI

- **Giỏ hàng là state trong bộ nhớ:** không reload/`page.goto('/cart')` sau khi thêm; phải click link `Giỏ hàng`. Đây là ràng buộc kỹ thuật của SUT, không phải expected.
- **Click đầu bị nuốt:** helper setup click tối đa 2 lần cho đến khi có feedback. B02 là case duy nhất kiểm đúng click đầu; nếu B02 fail, đó là bug FR-06/FR-24, không phải lỗi helper.
- **SRS không quy định:**
  - Giỏ có persist qua reload không → **không test**.
  - Số lượng tối đa → **không test**.
  - Badge có hiển thị số 0 hay ẩn → chỉ test badge khi có hàng.
  - Text dialog xác nhận → chỉ assert dialog xuất hiện, không assert text.
- **Hình minh họa:** chỉ assert có `img`/`svg`; không đánh giá thẩm mỹ.
- **FR-07 yêu cầu cột "Đơn giá"** nhưng SUT có thể ghi "Giá"; B14 giữ expected theo SRS, không hạ theo SUT.
- **Case không automate được:** đánh giá trực quan "hình minh họa đẹp/thân thiện" không đưa vào; đã thay bằng assert có phần tử minh họa.

## 6. Thứ tự chạy đề xuất

`B01 → B14 → B02 → B03 → B07 → B08 → B04 → B05 → B06 → B13 → B09 → B10 → B11 → B12`

- Mỗi test dùng context mới để giỏ luôn rỗng.
- B02 chạy sớm để xác nhận bug click đầu; các test sau dùng helper.
- B09/B10 (dialog) và B04–B06 (nút +/-) có thể fail ngay ở bước tìm control; vẫn giữ để report thể hiện đúng thiếu sót.
