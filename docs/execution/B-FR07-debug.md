# B-FR07 – Debug log G3 (Chromium)

- **Ngày:** 2026-12-13
- **Lệnh:** `npx playwright test tests/23120190_B-FR07-cart.spec.ts --project=chromium --reporter=line`
- **Kết quả:** 14 test, **1 pass / 13 fail**, thời gian ~2,3 phút.
- **Môi trường:** backend `:3000`, web `:5173`, Chromium, `workers: 1`.
- **Nguyên tắc:** không sửa expected, không skip, không hạ oracle theo SUT.

## 1. Test fail và phân loại

| ID | Kỳ vọng (SRS) | Thực tế | Phân loại |
|---|---|---|---|
| B01 | Empty state có message + hình minh họa + link `Tiếp tục mua sắm` | Có message + link, **không có** `img`/`svg` minh họa | Bug FR-07/FR-24 (O10) |
| B02 | Click đầu tiên thêm hàng, nút đổi `Đã thêm`, giỏ có 1 dòng | Click đầu bị nuốt; không feedback; giỏ 0 dòng | Bug FR-06/FR-24 (O5) |
| B03 | Thêm cùng sản phẩm lần 2 tăng số lượng, vẫn 1 dòng | Tạo 2 dòng, mỗi dòng số lượng 1 | Bug FR-07 (O6) |
| B04 | Nút `+` tăng số lượng | Không có nút `+` | Bug FR-07 (O7) |
| B05 | Nút `-` giảm số lượng | Không có nút `-` | Bug FR-07 (O7) |
| B06 | Số lượng không xuống dưới 1 | Không có nút `-` để kiểm biên | Bug FR-07 (O7) |
| B08 | Nhãn `Tổng cộng`, không có `Tổng tạm tính` | Nhãn `Tổng tạm tính`; số tiền 88.000.000 ₫ vẫn đúng | Bug FR-07 (O9) |
| B09 | Xóa phải có dialog; hủy thì dòng còn | Không có dialog; click Xóa xóa ngay | Bug FR-07/FR-24 (O8) |
| B10 | Xóa phải có dialog; đồng ý thì dòng mất | Không có dialog; dòng mất ngay | Bug FR-07/FR-24 (O8) |
| B11 | Nút `Tiếp tục mua sắm` về `/` | Giỏ có hàng dùng link `← Mua tiếp` | Bug FR-07 (O11) |
| B12 | Badge tổng quantity cạnh link Giỏ hàng | Header chỉ có text `Giỏ hàng`, không có badge | Bug FR-23 |
| B13 | Quantity chỉ nhận số nguyên ≥ 1; input có `min=1`, `step=1` | Không có `min`/`step`; nhận 0 và thêm vào giỏ số lượng 0 | Bug FR-06 |
| B14 | Cột `Đơn giá` | Cột ghi `Giá` | Bug FR-07 (sai nhãn cột) |

## 2. Test pass

B07: thành tiền dòng = đơn giá × số lượng (45.000.000 × 3 = 135.000.000 ₫), định dạng `₫` và phân cách hàng nghìn đúng.

## 3. Sửa lỗi kỹ thuật trong G3

- Giỏ là React state trong memory: mọi điều hướng sau khi thêm dùng link SPA (`Giỏ hàng`, logo `EShop`), không `page.goto('/cart')`, không reload.
- Helper `addUntilFeedback()` click tối đa 2 lần và chờ nút trở lại `Thêm vào giỏ hàng` trước lần thêm kế tiếp; chỉ B02 click đúng 1 lần.
- B08 thêm 2 sản phẩm: sau sản phẩm đầu phải về trang chủ rồi mở sản phẩm 2 bằng link, giữ nguyên giỏ.
- B09/B10 đăng ký `page.once('dialog')` trước khi click Xóa; dialog không xuất hiện nên cờ `dialogSeen = false`.
- B13 kiểm `min`/`step`, `validity.valid`, và số lượng thực tế trong giỏ sau khi thêm với `0`.

## 4. Screenshot / trace

Mỗi case fail có `test-results/23120190_B-FR07-cart-<case>-chromium/test-failed-1.png` + `trace.zip`. Artifact tạm, không commit.

## 5. Kết luận

Spec chạy hết 14 case, không lỗi cú pháp. 13 fail là các thiếu sót FR-06/FR-07/FR-23/FR-24 đã ghi trong recon; B07 xác nhận phần tính tiền hoạt động. Đủ điều kiện chuyển G4.

## 6. G5 – sau khi fix review (2026-12-13)

Lệnh: `npx playwright test tests/23120190_B-FR07-cart.spec.ts --project=chromium --reporter=line`
Kết quả: **1 pass / 13 fail** (chỉ B07 pass), ~2,3 phút. Không đổi expected, không skip.

| Finding | Đã làm | Trạng thái |
|---|---|---|
| BF-01 | B06 bỏ `click({ trial: true })`, click thật nút `-`; nếu nút disabled thì bỏ click và assert quantity vẫn `1` | Fixed |
| BF-02 | B13 bỏ oracle cứng `min/step`, lặp `invalidQuantities` (0, -1, 1.5); chấp nhận HTML5 chặn hoặc JS clamp, cuối cùng assert mọi quantity trong giỏ là số nguyên `>= 1` | Fixed |
| BF-03 | B02 chấp nhận 1 trong 3 feedback: nút `Đã thêm`, toast text, badge `1` trên header | Fixed |
| BF-04 | B03 chuyển row count sang `expect.soft`, thêm soft assert quantity `2` và thành tiền `60,000,000 ₫` để giữ đủ evidence | Fixed |
| BF-05 | B09/B10 dùng `waitForEvent('dialog', { timeout: 3000 })` thay vì đọc cờ ngay sau click | Fixed |
| BF-06 | B12 scope badge vào link Giỏ hàng, không tìm text `2` toàn header | Fixed |

Kết quả mới đáng chú ý:
- B13 (sau khi loop đủ 3 giá trị): SUT nhận quantity `0`, tạo dòng giỏ với số lượng `0` và thành tiền `0 ₫` → fail đúng bug FR-06. Giá trị `1.5` bị HTML5 chặn.
- B06: SUT không render nút `-` trong dòng giỏ → fail đúng bug FR-07.
- B09/B10: không có dialog xác nhận; click `Xóa` xóa ngay → fail đúng bug FR-07/FR-23.
- B02: click đầu tiên vẫn bị nuốt, không có feedback và giỏ rỗng → fail đúng bug FR-07.
