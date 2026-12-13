# B-FR07 – Review G4 (audit độc lập)

> Phạm vi: `tests/23120190_B-FR07-cart.spec.ts`, `pages/CartPage.ts`, `data/B-FR07.cases.json`, `docs/test-design/B-FR07.md`, `docs/execution/B-FR07-debug.md`, `eshop-sut/README.md` (FR-06, FR-07, FR-23, FR-24).
> G4 chỉ đọc và ghi finding; **không sửa code**.

## 1. Kết luận

**CHƯA ĐẠT**. Coverage 14/14 nhưng có **2 finding High** (B06 không thực sự click nút `-`; B13 biến `min/step` thành oracle cứng) và 2 Medium về oracle quá hẹp (B02, B03). Cần sửa trước official để tránh false fail và tránh bỏ sót bug biên.

## 2. Findings

| ID | Severity | Vấn đề | Bằng chứng (file:line) | Vì sao AI bỏ sót | Cách sửa |
|---|---|---|---|---|---|
| BF-01 | High | B06 dùng `click({ trial: true })` — Playwright chỉ kiểm tra actionability, **không thực hiện click**. Vì vậy hành vi "bấm `-` khi quantity = 1" không được kiểm tra: nút disable → pass; nút enable nhưng no-op (SRS cho phép) → fail oan vì `toBeDisabled`; nút enable nhưng giảm về 0 → fail nhưng không có bằng chứng click thật. | `tests/23120190_B-FR07-cart.spec.ts:95-101`; `docs/test-design/B-FR07.md` B-R06/B06 | Dùng `trial` để tránh làm thay đổi state khi SUT thiếu nút, không nhận ra `trial` không bao giờ click. | Bỏ `trial`, click thật; chấp nhận 2 hành vi: nút disabled **hoặc** click không đổi. Assert quantity vẫn `1` và không có dòng quantity 0/âm. |
| BF-02 | High | B13 biến `min="1"`/`step="1"` thành assertion bắt buộc (dù là `soft`, fail vẫn làm test fail). SRS FR-06 chỉ yêu cầu "chỉ nhận số nguyên dương, tối thiểu 1"; design ghi rõ "min/step **hoặc** clamp". Một SUT clamp bằng JS mà không có attribute sẽ bị fail oan. Đồng thời `invalidQuantities: [0, -1, 1.5]` trong data không được dùng; chỉ test 0. | `tests/23120190_B-FR07-cart.spec.ts:203-223`; `docs/test-design/B-FR07.md:22`; `data/B-FR07.cases.json` (B13) | Lấy assertion từ attribute quan sát ở recon thay vì đối chiếu lại SRS; chỉ chạy một giá trị invalid cho nhanh. | Bỏ yêu cầu cứng `min/step` (chỉ ghi nhận); lặp `invalidQuantities`, với mỗi giá trị kiểm tra input bị chặn/clamp và giỏ không có quantity <1 hoặc không phải số nguyên. |
| BF-03 | Medium | B02 chỉ chấp nhận feedback bằng nút đổi text `Đã thêm`. SRS FR-06/FR-24 cho phép **toast hoặc badge**; một implementation đúng với toast sẽ bị fail oan. | `tests/23120190_B-FR07-cart.spec.ts:32-34`; `data/B-FR07.cases.json` (B02 `visibleText`) | Bám theo text quan sát được của SUT, quên SRS cho phép nhiều dạng feedback. | Dùng `.or()`: nút `Đã thêm` **hoặc** toast/`[role=status]` **hoặc** badge tăng; sau đó vẫn kiểm tra giỏ có 1 dòng. |
| BF-04 | Medium | B03 hard-assert số dòng = 1 trước khi kiểm quantity/thành tiền. Khi merge sai (SUT tạo 2 dòng), test dừng ngay, không thu được evidence quantity và `60,000,000 ₫`; debug/report thiếu dữ liệu để kết luận. | `tests/23120190_B-FR07-cart.spec.ts:47-50` | Đặt hard assert ở điều kiện tiên quyết, chưa dùng soft để gom nhiều evidence. | Chuyển row count sang `expect.soft`, thêm soft assert quantity = 2 và thành tiền; cuối test vẫn fail nhưng đủ 3 evidence. |
| BF-05 | Low | B09/B10 đọc cờ `dialogSeen` ngay sau `click()`. Dialog event thường được dispatch trong lúc click, nhưng không có wait tường minh; trên WebKit có thể chậm hơn. | `tests/23120190_B-FR07-cart.spec.ts:147-155`, `:166-173` | Tin rằng event handler chạy đồng bộ với click. | Chờ dialog bằng `page.waitForEvent('dialog', { timeout: 3000 }).catch(() => null)` trước/sau click, thay vì đọc cờ ngay. |
| BF-06 | Low | B12 kiểm badge bằng text `2` xuất hiện ở bất kỳ đâu trong header; nếu navbar có text `2` khác (ví dụ số thông báo), test pass dù badge giỏ hàng sai. | `tests/23120190_B-FR07-cart.spec.ts:196-199` | Chọn locator rộng cho nhanh. | Scope vào link Giỏ hàng: `cartLink().locator('span')` hoặc phần tử badge cụ thể; assert đúng `2`. |

## 3. Checklist audit

| Mục | Kết quả | Ghi chú |
|---|---|---|
| Coverage | PASS | 14/14: empty, add, merge, +/- , remove dialog, total, label, badge, continue, quantity edge, header. |
| Selector | PASS | Row theo tên sản phẩm; không `nth-child` mơ hồ cho row. `td:nth-child(3)` chỉ dùng cho cột số lượng, chấp nhận được. |
| Assertion | FAIL một phần | Đủ pattern (text/count/value/poll/url/soft); BF-01 không click thật, BF-02 oracle sai, BF-03 quá hẹp. |
| Wait / race | PASS một phần | Không `waitForTimeout`; BF-05 đọc dialog chưa tường minh. |
| Data-driven | FAIL một phần | Input lấy từ JSON; BF-02 bỏ qua `invalidQuantities`, BF-03 hardcode dạng feedback. |
| Expected theo SRS | FAIL một phần | BF-02/BF-03 chặt hơn SRS; các case khác giữ đúng expected, không hạ theo SUT. |
| Browser | RỦI RO | Dialog native và WebKit có thể khác Chromium; G6 phải chạy đủ 3 browser trước official. |
| Isolation / cleanup | PASS | Context mới mỗi test, giỏ reset; không dùng chung state; không reload. |

## 4. Việc cần làm ở G5

1. BF-01: click thật nút `-`, chấp nhận disabled hoặc no-op.
2. BF-02: bỏ oracle `min/step`, loop đủ 0/-1/1.5 và kiểm giỏ.
3. BF-03: chấp nhận toast/badge/nút đổi text.
4. BF-04: soft assert để giữ evidence quantity/thành tiền.
5. BF-05/BF-06: xử lý nếu còn thời gian.

## 5. Xác nhận

- Không sửa spec/page object/data trong G4.
- Không tạo/sửa `reports/`.
- Không đổi expected của 13 case fail; các fail hiện tại vẫn là bug SUT.
