# Video demo – Task 2 (lời thoại đọc theo)

- **Yêu cầu:** unlisted YouTube, ≥5 phút, tiếng Việt, có `whoami` + `hostname` (hoặc face-cam), demo multi-browser + HTML report, kể 1 fix.
- **Cách dùng:** mở file này trên màn hình phụ, đọc chậm. Chỗ `[...]` là thao tác, không đọc. Có thể bỏ bớt câu nếu vấp; miễn đủ ý.
- **Tổng độ dài lời thoại:** ~1.100 từ ≈ 6,5–7 phút.

---

## Đoạn 1 – Mở đầu + authorship (0:00–0:40)

> Xin chào thầy cô và các bạn. Em là Nguyễn Lê Thế Vinh, MSSV 23120190. Đây là video demo bài HW04 – Automation Testing.
>
> Để chứng minh video do chính em thực hiện, em chạy vài lệnh xác danh:

```bash
whoami
hostname
date
pwd
```

> Em đang làm trong thư mục `hw04` của repo bài tập. Còn đây là các commit có thay đổi file test script:

```bash
git log --oneline -- tests/*.spec.ts
```

> Có đúng 8 commit đụng vào file `.spec.ts`, đạt yêu cầu tối thiểu 8 commit của đề.

---

## Đoạn 2 – Giới thiệu 3 feature và data-driven (0:40–2:00)

> Bài làm có 3 feature, mỗi feature lấy từ một pool, đúng 3 feature em đã chọn ở HW02.
>
> Thứ nhất là A-FR02 – đăng nhập và khóa tài khoản, thuộc pool A.
> Thứ hai là B-FR07 – giỏ hàng, thuộc pool B.
> Thứ ba là C-FR14 – quản lý danh mục bên trang admin, thuộc pool C.
>
> Mỗi feature em automate 14 test case, tổng cộng 42 case, vượt mức tối thiểu 12 case mỗi feature.

```bash
ls tests data pages
```

> Thư mục `tests` chứa 3 spec, `pages` chứa 3 page object, còn `data` chứa 3 file JSON. Điểm quan trọng là toàn bộ dữ liệu test nằm trong file JSON, không hardcode trong script.

```bash
python3 -m json.tool data/B-FR07.cases.json | head -40
```

> Mỗi case có id, phần `data` là đầu vào, phần `expected` là kết quả mong đợi lấy từ SRS. Script chỉ đọc file này qua helper `loadCases`, nên không có mảng hay object test data nào nằm trong spec.

```bash
python3 -c "import json;print([len(json.load(open(f))['cases']) for f in ['data/A-FR02.cases.json','data/B-FR07.cases.json','data/C-FR14.cases.json']])"
```

> Cả ba file đều 14 case. Playwright sẽ thấy 126 test, vì 42 case nhân với 3 browser.

```bash
npx playwright test --list | tail -2
```

> Về assertion, em dùng 4 nhóm khác nhau. Một là kiểm URL sau khi đăng nhập hoặc sau khi mở giỏ. Hai là kiểm text và trạng thái hiển thị, ví dụ thông báo lỗi, nút, dòng sản phẩm. Ba là kiểm số lượng và giá trị, ví dụ giỏ có đúng 1 dòng, số lượng bằng 2, thành tiền 60 triệu. Bốn là `expect.soft` và `expect.poll` để gom nhiều bằng chứng trong một test và chờ bảng cập nhật.
>
> Mỗi test chạy trong context riêng, giỏ hàng và localStorage sạch. Riêng feature danh mục có `beforeEach` dọn dữ liệu rác và `afterEach` xóa qua API đúng những category do test tạo, không xóa 3 category seed.

---

## Đoạn 3 – Kể 2 fix AI làm sai (2:00–3:40)

### Fix 1 – B06: `click({ trial: true })` không hề click (60–70 giây)

**Thao tác 1 – mở code TRƯỚC khi sửa:**

```bash
git show 7356ed0^:tests/23120190_B-FR07-cart.spec.ts | sed -n '93,102p'
```

Chỉ vào màn hình 2 dòng: `await expect.soft(minus).toBeDisabled();` và `await minus.click({ trial: true })`.

**Nói:**

> Đây là test B06 – số lượng không được giảm dưới 1. AI viết `click({ trial: true })`.
>
> Nghe rất hợp lý: dùng `trial` để kiểm tra nút có bấm được không mà không làm đổi state. Nhưng `trial: true` chỉ kiểm tra actionability, nó **không bao giờ thực hiện click**. Nghĩa là test chưa hề kiểm tra hành vi bấm nút trừ. Nếu nút trừ tồn tại và bấm làm số lượng về 0 thì test vẫn có thể pass.
>
> AI còn ép `toBeDisabled`, trong khi SRS chỉ yêu cầu số lượng tối thiểu là 1, cho phép hoặc disable nút, hoặc bấm vào không đổi. Vậy oracle của AI chặt hơn SRS.

**Thao tác 2 – mở code SAU khi sửa:**

```bash
sed -n '116,131p' tests/23120190_B-FR07-cart.spec.ts
```

Chỉ vào: `if (!(await minus.isDisabled())) { await minus.click(); }` và dòng `expect(quantityAtMin).toBeGreaterThanOrEqual(1);`.

**Nói:**

> Cách em sửa: bỏ `trial`, nếu nút không disabled thì click thật, sau đó assert ô số lượng vẫn là 1 và luôn lớn hơn hoặc bằng 1.
>
> Khi chạy lại, SUT không render nút trừ trong dòng giỏ, nên B06 fail đúng là bug thật.

**Thao tác 3 (tuỳ chọn) – xem đúng dòng thay đổi:**

```bash
git show 7356ed0 -- tests/23120190_B-FR07-cart.spec.ts | grep -n -C 8 "trial"
```

### Fix 2 – A12: `getByText` không đọc `value` của input (30 giây)

**Thao tác 1 – code TRƯỚC khi sửa:**

```bash
git show 00161c0^:tests/23120190_A-FR02-login.spec.ts | sed -n '172,177p'
```

Chỉ vào: `toHaveAttribute('type', 'password')` và `await expect(page.getByText(data.password)).toHaveCount(0);`.

**Nói:**

> Đây là test A12 – mật khẩu không được hiện plaintext. AI kiểm bằng `getByText`. Nhưng `getByText` chỉ tìm text node, không đọc `value` của input. Vì vậy assertion này luôn pass kể cả khi mật khẩu đang hiện rõ trong ô.

**Thao tác 2 – code SAU khi sửa:**

```bash
sed -n '165,183p' tests/23120190_A-FR02-login.spec.ts
```

Chỉ vào: `page.locator('input').evaluateAll(...)` và `expect(plaintextInputs).toBe(0);`.

**Nói:**

> Em sửa: đọc toàn bộ input trong DOM, nếu có input `type=text` chứa đúng mật khẩu thì fail. Đồng thời lấy `expected.fieldType` từ JSON thay vì hardcode `'password'`.
>
> Chạy lại thì A12 fail thật, vì SUT để cả email và mật khẩu là `type=text`, tức mật khẩu hiện plaintext.

**Kết đoạn 3:**

> Bài học của em là: code AI viết rất thuyết phục, nhưng phải kiểm chứng API thật của công cụ và đối chiếu lại SRS, không tin cảm giác “nghe đúng”.

---

## Đoạn 4 – Chạy multi-browser (3:40–5:00)

> Giờ em chạy toàn bộ suite trên 3 browser. Trước đó reset SUT để database sạch.

```bash
./scripts/reset_sut.sh
```

> Script này dừng 3 server cũ, khởi động lại backend, web và admin, rồi chờ seed xong.

```bash
./scripts/run_official.sh
```

> Script chạy 9 lượt: A-FR02 trên chromium, firefox, webkit; sau đó B-FR07; rồi C-FR14. Mỗi lượt sinh một HTML report và một file JSON riêng trong thư mục `reports`.
>
> Như các bạn thấy, có nhiều test fail. Đây là fail do bug thật của SUT, không phải script hỏng: cả 3 browser cho cùng một kết quả, cùng một test fail, nên rất ổn định. Em đã đối chiếu từng fail với SRS và ghi trong tài liệu review.
>
> Em tạm dừng quay để script chạy nốt 9 lượt, khoảng 15 phút.

---

## Đoạn 5 – Mở HTML report (5:00–6:30)

> Script đã chạy xong. Em kiểm tra số report và số screenshot:

```bash
ls reports/*/*/index.html | wc -l
find evidence/failures -name "*.png" | wc -l
```

> Đủ 9 report, và 63 screenshot cho 63 lượt test fail.
>
> Giờ em mở report của feature login trên chromium:

```bash
npx playwright show-report reports/A-FR02/chromium
```

> Ngay tiêu đề report đã có “Run by: 23120190”. Em bấm “Show metadata” để xem metadata của lần chạy, có Run by và Run at theo định dạng ISO.
>
> Em mở một test fail, ví dụ A12 – mật khẩu không hiển thị plaintext. Ở đây report ghi rõ: input mật khẩu có `type` là `text` thay vì `password`, nên mật khẩu hiện rõ trên màn hình. Report còn kèm screenshot và trace để xem lại từng bước.
>
> Tương tự, report của giỏ hàng cho thấy 13 trên 14 test fail, vì SUT nuốt click đầu tiên, không merge sản phẩm trùng, không có nút tăng giảm, không có dialog xác nhận xóa.

---

## Đoạn 6 – Tổng kết (6:30–7:00)

> Tổng kết lại: 3 feature, 42 test case automated, chạy 9 lượt trên 3 browser, tổng cộng 126 lượt test. Kết quả 63 pass và 63 fail, mỗi browser 21 pass và 21 fail, giống nhau ở cả ba.
>
> Các nhóm bug chính: login tăng bộ đếm sai và khóa 180 giây thay vì 30 giây; giỏ hàng nuốt click đầu, không merge, không có nút tăng giảm và không có dialog xóa; admin cho tạo danh mục tên rỗng và token user thường vẫn đọc được dữ liệu admin.
>
> Toàn bộ bug đã được ghi trong bug report và GitHub Issues kèm screenshot. Em cảm ơn thầy cô đã xem video.

---

## Checklist trước khi upload

- [ ] ≥5 phút, tiếng Việt rõ, không AI voice.
- [ ] Có `whoami` + `hostname` (hoặc face-cam).
- [ ] Thấy đủ chromium / firefox / webkit chạy.
- [ ] Thấy report + “Run by: 23120190” + timestamp ISO.
- [ ] Kể ít nhất 1 fix và lý do AI sai.
- [ ] Upload **Unlisted**, tiêu đề `HW04 – 23120190 – Automation Testing Demo`.
- [ ] Dán link vào `README.md` và `report/MAIN_REPORT.md`.
