# HW04 – Generate: Prompt thiết kế, data và script

> **Người gửi:** sinh viên 23120190
> **Người nhận:** Manager + các worker (`scout`, `task`, `reviewer`)
> **Phạm vi:** P0–P4 trong `PLAN_HW04.md`, cho 3 feature:
>
> | Feature | Nội dung | Spec file | Data file |
> |---|---|---|---|
> | A-FR02 | Login & khóa tài khoản (Web) | `tests/23120190_A-FR02-login.spec.ts` | `data/A-FR02.cases.json` |
> | B-FR07 | Giỏ hàng (Web) | `tests/23120190_B-FR07-cart.spec.ts` | `data/B-FR07.cases.json` |
> | C-FR14 | Quản lý danh mục (Admin) | `tests/23120190_C-FR14-category.spec.ts` | `data/C-FR14.cases.json` |
>
> Execute, bug report và report là các bước sau, **không** nằm trong bộ prompt này.

---

## PHẦN A – Chỉ dẫn cho Manager

1. **Mỗi bước là đúng một lần giao việc.** Gửi đúng prompt của bước đó, không gộp, không tự viết lại.
2. **Ghép Phần B vào đầu mọi prompt** gửi worker.
3. **Thứ tự:** G0 xong mới làm các feature. Ba feature **độc lập, chạy song song** (`‖`). Trong một feature phải tuần tự G1 → G2 → G3 → G4 → G5.
4. **Chỉ một agent ghi `report/AI_LOG.md` tại một thời điểm.** Hai bước song song thì agent xong sau phải đợi agent kia ghi xong.
5. **Mỗi feature ghi file riêng** nên không đụng nhau. Commit thì Manager làm tuần tự, mỗi lần chỉ `git add` file của bước đó và `report/AI_LOG.md`.
6. **Sau mỗi bước, Manager tự kiểm tra tiêu chí "Xong khi"** rồi commit đúng message ghi ở bước. Không đạt thì giao prompt sửa có nêu rõ chỗ thiếu, không giao lại y nguyên.
7. **Không push, không tạo Issue.** Người dùng tự làm.
8. **Báo cáo cho người dùng sau mỗi bước:** một dòng gồm trạng thái, số test case và file.
9. **Dừng ở bước 🧑 cuối cùng.** Không tự làm Execute hay Bug report.

### Vì sao worker không được lấy expected từ code SUT

Đề yêu cầu test case sinh từ SRS, sau đó review AI. Nếu worker đọc code rồi chép expected theo code (kể cả code sai), test sẽ luôn pass và mất khả năng phát hiện bug. Vì vậy:

- **Được** đọc `frontend-web/src`, `frontend-admin/src`, DOM hoặc dùng browser để lấy **selector, route, cấu trúc trang**.
- **Cấm** lấy expected, thông báo, status, thời gian khóa từ code/DB/hành vi thực tế.
- Expected chỉ từ `eshop-sut/README.md` (FR-xx, SEC-xx) và `docs/test-design/*.md` đã được review.

| Bước | Agent | Việc | Phụ thuộc |
|---|---|---|---|
| G0 | scout | Setup SUT, baseline, route, selector, dữ liệu seed | — |
| A-G1 | task | A-FR02: thiết kế ≥12 TC | G0 |
| B-G1 | task | B-FR07: thiết kế ≥12 TC | G0 ‖ |
| C-G1 | task | C-FR14: thiết kế ≥12 TC | G0 ‖ |
| G2 | task | Tạo 3 file data JSON | 3 × G1 |
| A-G3 | task | Sinh spec + page object A-FR02 | A-G1, G2 |
| B-G3 | task | Sinh spec + page object B-FR07 | B-G1, G2 |
| C-G3 | task | Sinh spec + page object C-FR14 | C-G1, G2 |
| A-G4 | reviewer | Audit A-FR02 | A-G3 |
| B-G4 | reviewer | Audit B-FR07 | B-G3 |
| C-G4 | reviewer | Audit C-FR14 | C-G3 |
| A-G5 | task | Fix A-FR02 theo review | A-G4 |
| B-G5 | task | Fix B-FR07 theo review | B-G4 |
| C-G5 | task | Fix C-FR14 theo review | C-G4 |
| G6 | reviewer | Audit chéo 3 feature trước khi chạy official | 3 × G5 |
| 🧑 | NGƯỜI DÙNG | Review test design + script, chuẩn bị chạy official | G6 |

---

## PHẦN B – Bối cảnh chung (ghép vào đầu MỌI prompt)

```text
BỐI CẢNH CHUNG – HW04 Automation Testing, bước Generate (đọc kỹ trước khi làm)
- Thư mục làm việc: /home/zinn/zinn/testing/hw04. Đề: "2026.HW04.Automation Testing_En.pdf". Quy tắc: agent.md (BẮT BUỘC đọc và tuân theo).
- Repo: https://github.com/tzin1401/testing-hw04 (remote origin). KHÔNG push, KHÔNG tạo issue, KHÔNG commit (Manager tự commit).
- Sinh viên: 23120190. Mọi HTML report chính thức phải hiển thị "Run by: 23120190" + timestamp ISO.
- SUT: EShop tại eshop-sut/ (backend http://localhost:3000, web http://localhost:5173, admin http://localhost:5174). Nếu chưa có thì clone https://github.com/ttbhanh/eshop-sut. Reset bằng scripts/reset_sut.sh. Tài khoản seed: admin@eshop.com / Admin123!, test@eshop.com / Test1234!.
- 3 feature: A-FR02 Login & khóa tài khoản (web), B-FR07 Giỏ hàng (web), C-FR14 Quản lý danh mục (admin).
- Nguồn expected DUY NHẤT: eshop-sut/README.md (FR-xx, SEC-xx) và docs/test-design/*.md đã review. Được đọc frontend source/DOM chỉ để lấy selector; CẤM lấy expected từ code/DB/hành vi thực tế.
- Stack: Playwright + TypeScript. 3 browser: chromium, firefox, webkit. Data-driven: input/expected trong data/*.json, không hardcode mảng/object test data trong spec.
- Mỗi feature tối thiểu 12 TC automated; toàn suite tối thiểu 3 assertion pattern khác nhau. Case không automate được phải ghi rõ và bù case khác.
- Agent chỉ chạy Playwright với --reporter=line để debug. KHÔNG dùng --reporter=html, KHÔNG tạo/sửa file trong reports/. HTML report chính thức do sinh viên chạy.
- Không sửa code SUT, không xóa dữ liệu seed, không dùng chung token/context giữa test.
- Quy tắc AI log: prompt có cụm "ghi vào log" thì sau khi xong PHẢI append một entry vào report/AI_LOG.md theo đúng định dạng trong agent.md mục 1. AI tool = tên agent + model của chính bạn. Thời gian lấy bằng lệnh `date "+%Y-%m-%d %H:%M"`. Prompt ghi NGUYÊN VĂN (bỏ cụm "ghi vào log"). Mục Human review để trống. Nếu agent khác đang ghi log thì đợi.
- Cấm: bịa kết quả chạy, bịa screenshot, sửa expected cho pass, sửa test của feature khác.
- Cuối mỗi lần làm: báo lại cho Manager file đã tạo/sửa, số test case đã thêm và bằng chứng cho từng tiêu chí "Xong khi".
```

---

## PHẦN C – Prompt từng bước

### G0 – scout – Setup và khảo sát SUT

```text
Ghi vào log. Generate – G0: setup SUT và khảo sát 3 feature trước khi thiết kế test.
1. Kiểm tra môi trường: Node, npm, git, Playwright. Nếu chưa có eshop-sut/ thì clone https://github.com/ttbhanh/eshop-sut vào hw04/eshop-sut. Ghi commit hash SUT.
2. Cài dependency backend, frontend-web, frontend-admin. Seed DB bằng node database.js. Khởi động 3 server ở background; kiểm tra http://localhost:3000/api/products, http://localhost:5173, http://localhost:5174.
3. Với mỗi feature, khảo sát:
   - Route/màn hình và điều kiện đăng nhập.
   - Input/button/table/message quan trọng.
   - Selector ổn định nên dùng: role, label, placeholder, text; tránh CSS class/nth-child nếu có thể.
   - Dữ liệu seed cần dùng (sản phẩm ID nào, category nào, tài khoản nào).
   - Những điểm dễ flaky (chờ network, alert, dialog, localStorage).
4. Ghi docs/recon.md: baseline commit, lệnh chạy, bảng route/selector/data cho từng feature, ghi chú SRS mơ hồ. Chụp screenshot recon vào docs/recon/ (không phải evidence chính thức).
5. Khởi tạo package.json và cài @playwright/test; cài browsers: npx playwright install --with-deps chromium firefox webkit.
Xong khi: SUT chạy được; docs/recon.md có baseline + bảng selector/route/data cho 3 feature; npx playwright --version chạy được; không sửa code SUT.
```

Commit: `chore: setup playwright and recon eshop features`

---

### A-G1 – task – Thiết kế test case A-FR02

```text
Ghi vào log. Generate – A-FR02 G1: thiết kế test case cho Đăng nhập và khóa tài khoản (Web).
Đọc eshop-sut/README.md phần FR-02, FR-22, FR-24, SEC-01..SEC-07; đọc docs/recon.md. Không đọc code backend để lấy expected.
Tạo docs/test-design/A-FR02.md gồm:
1. Bảng requirement ID (A-R01, A-R02, ...) trích SRS: yêu cầu, expected, nguồn (FR-xx/SEC-xx), chỗ mơ hồ.
2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (email/password/số lần sai/wait), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
   Bắt buộc phủ:
   - Đăng nhập đúng.
   - Sai mật khẩu lần 1, lần 2: chưa khóa.
   - Sai lần 3: khóa 30 giây.
   - Đúng trong lúc khóa: bị từ chối.
   - Sau >30 giây: đăng nhập đúng thành công.
   - Email sai format: bị chặn/không gửi request (FR-02 yêu cầu type=email).
   - Email rỗng, password rỗng.
   - Email không tồn tại: lỗi chung, không lộ tài khoản.
   - Thông báo khóa không lộ chi tiết nguyên nhân.
   - Password field không hiển thị plaintext (FR-22).
   - Counter tăng đúng 1 mỗi lần sai (theo SRS).
3. Bảng data-driven: cột cho JSON (caseId, email, password, wrongAttempts, waitMs, expectedUrl, expectedMessage, expectedFieldType...).
4. Ghi chú AI: chỗ SRS mơ hồ, case nào không tự động hóa được và vì sao.
Không sinh code Playwright ở bước này. Không lấy expected từ code SUT.
Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
```

Commit: `docs(test-design): login and lockout cases`

---

### B-G1 – task – Thiết kế test case B-FR07

```text
Ghi vào log. Generate – B-FR07 G1: thiết kế test case cho Giỏ hàng (Web).
Đọc eshop-sut/README.md phần FR-07, FR-06, FR-23, FR-24, SEC computer; đọc docs/recon.md. Không đọc code backend để lấy expected.
Tạo docs/test-design/B-FR07.md gồm:
1. Bảng requirement ID (B-R01, ...) trích SRS: yêu cầu, expected, nguồn, chỗ mơ hồ.
2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (product, quantity, thao tác), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
   Bắt buộc phủ:
   - Giỏ rỗng: thông báo + hình minh họa.
   - Thêm 1 sản phẩm: hiện trong giỏ, đúng giá/số lượng.
   - Thêm cùng sản phẩm lần 2: tăng quantity, không tạo dòng mới.
   - Nút + tăng quantity; nút - giảm quantity.
   - Quantity tối thiểu 1 (không âm/0).
   - Xóa sản phẩm: có dialog xác nhận; hủy dialog thì sản phẩm còn.
   - Tổng tiền = giá × quantity; thành tiền từng dòng đúng.
   - Nhãn đúng "Tổng cộng" (không phải "Tổng tạm tính").
   - Nút "Tiếp tục mua sắm" quay về trang chủ.
   - Badge số lượng trên navbar.
   - Quantity 0/âm/số thập phân bị chặn (FR-06).
3. Bảng data-driven: cột cho JSON (caseId, productId, quantity, action, expectedRowCount, expectedTotal, expectedLabel...).
4. Ghi chú AI: SRS không nói rõ điểm nào (ví dụ lưu giỏ qua reload, max quantity); case nào không tự động hóa được.
Không sinh code Playwright ở bước này. Không hạ expected chỉ vì SUT có thể thiếu nút/dialog.
Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
```

Commit: `docs(test-design): shopping cart cases`

---

### C-G1 – task – Thiết kế test case C-FR14

```text
Ghi vào log. Generate – C-FR14 G1: thiết kế test case cho Quản lý danh mục (Admin).
Đọc eshop-sut/README.md phần FR-14, FR-12, FR-22, SEC-02, SEC-03, SEC-04; đọc docs/recon.md. Không đọc code backend để lấy expected.
Tạo docs/test-design/C-FR14.md gồm:
1. Bảng requirement ID (C-R01, ...) trích SRS: yêu cầu, expected, nguồn, chỗ mơ hồ.
2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (tên category), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
   Bắt buộc phủ:
   - Admin login và mở tab Danh mục.
   - Danh sách category hiển thị ID + tên.
   - Thêm category tên hợp lệ: xuất hiện trong danh sách.
   - Tên rỗng: không tạo, có lỗi.
   - Tên chỉ khoảng trắng: không tạo.
   - Tên trùng: ghi observation (SRS không cấm).
   - Xóa category: biến mất khỏi danh sách; chỉ xóa đúng category được chọn.
   - User thường không vào được Admin UI.
   - User thường không vào được route admin trực tiếp (FR-12, kiểm qua UI).
   - Tên có ký tự đặc biệt/HTML: hiển thị an toàn (SEC-04).
   - Tên dài: ghi observation nếu SRS không giới hạn.
   - Category mới xuất hiện sau reload.
3. Bảng data-driven: cột cho JSON (caseId, categoryName, role, action, expectedCount, expectedVisible, expectedError...).
4. Ghi chú AI: SRS chỉ cho thêm/xem/xóa (không sửa); chỗ mơ hồ; case nào không tự động hóa được.
Không sinh code Playwright ở bước này. Không lấy expected từ code SUT.
Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
```

Commit: `docs(test-design): admin category cases`

---

### G2 – task – Tạo data JSON cho 3 feature

```text
Ghi vào log. Generate – G2: tạo data-driven JSON cho 3 feature từ docs/test-design/.
Tạo:
- data/A-FR02.cases.json
- data/B-FR07.cases.json
- data/C-FR14.cases.json
Schema chung:
{
  "feature": "<A-FR02|B-FR07|C-FR14>",
  "cases": [
    {
      "id": "<ID>",
      "title": "<mô tả ngắn>",
      "type": "positive|negative|edge",
      "requirement": "FR-xx",
      "data": { ... input ... },
      "expected": {
        "url": "...", "visibleText": "...", "count": 0,
        "value": "...", "message": "...", "assertion": "url|text|count|value|soft|poll"
      }
    }
  ]
}
Quy tắc:
- Mọi input/expected lấy từ docs/test-design, không tự thêm case mới.
- Dùng placeholder {unique} cho email/tên category; không hardcode timestamp.
- Không đưa token/password seed vào JSON nếu không cần; helper đọc từ biến môi trường.
- Mỗi feature ≥12 case; tổng ≥36.
- Đảm bảo có đủ ít nhất 3 assertion pattern trong toàn suite (url, text/visible, count/value, soft/poll).
- Không hardcode test data trong spec; spec chỉ đọc JSON.
Kiểm tra bằng node -e "JSON.parse(require('fs').readFileSync(...))" cho cả 3 file.
Xong khi: 3 file JSON hợp lệ, số case khớp test design, có đủ 3 assertion pattern.
```

Commit: `test: add data-driven fixtures for three features` (gộp vào commit spec nếu cần)

---

### A-G3 – task – Sinh Playwright spec cho A-FR02

```text
Ghi vào log. Generate – A-FR02 G3: sinh Playwright spec + page object cho Login/lockout.
Input: docs/test-design/A-FR02.md, data/A-FR02.cases.json, docs/recon.md.
Tạo:
- tests/23120190_A-FR02-login.spec.ts
- pages/LoginPage.ts
- fixtures/runInfo.ts (nếu chưa có)
Yêu cầu:
- TypeScript, @playwright/test. Đọc JSON bằng fs; loop cases; không hardcode test data.
- Selector ưu tiên role/label/placeholder/text; tránh CSS class/nth-child. Nếu buộc dùng, comment lý do.
- Web-first assertion; không waitForTimeout trừ test chờ khóa 30s (dùng test.setTimeout(60000)).
- Dùng ≥3 assertion pattern: expect(page).toHaveURL, expect(locator).toHaveText/toBeVisible, expect(locator).toHaveAttribute/toHaveValue, expect.soft.
- Mỗi test độc lập: tạo user mới qua API helper với email unique; context mới; xóa localStorage trước test.
- Không sửa expected cho khớp SUT. Test fail là evidence.
- Chạy thử: npx playwright test tests/23120190_A-FR02-login.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật (selector sai, timeout, import); không sửa expected, không skip.
- Ghi docs/execution/A-FR02-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
```

Commit: `test(A-FR02): add data-driven login and lockout spec`

---

### B-G3 – task – Sinh Playwright spec cho B-FR07

```text
Ghi vào log. Generate – B-FR07 G3: sinh Playwright spec + page object cho Giỏ hàng.
Input: docs/test-design/B-FR07.md, data/B-FR07.cases.json, docs/recon.md.
Tạo:
- tests/23120190_B-FR07-cart.spec.ts
- pages/CartPage.ts
Yêu cầu:
- TypeScript, @playwright/test. Đọc JSON; loop cases; không hardcode test data.
- Selector ưu tiên role/label/text; bảng giỏ dùng row theo tên sản phẩm, không dùng nth-child mơ hồ.
- Web-first assertion; không waitForTimeout. Dùng ≥3 pattern: toHaveURL, toHaveText/toBeVisible, toHaveCount/toHaveValue, expect.soft.
- Mỗi test độc lập: context mới; login user qua UI hoặc helper; giỏ bắt đầu rỗng; không dùng chung state.
- Test đúng expected SRS, kể cả khi SUT thiếu nút +/- hoặc dialog xác nhận. Không hạ expected.
- Chạy thử: npx playwright test tests/23120190_B-FR07-cart.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật; không sửa expected, không skip.
- Ghi docs/execution/B-FR07-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
```

Commit: `test(B-FR07): add data-driven cart spec`

---

### C-G3 – task – Sinh Playwright spec cho C-FR14

```text
Ghi vào log. Generate – C-FR14 G3: sinh Playwright spec + page object cho Quản lý danh mục.
Input: docs/test-design/C-FR14.md, data/C-FR14.cases.json, docs/recon.md.
Tạo:
- tests/23120190_C-FR14-category.spec.ts
- pages/AdminCategoryPage.ts
Yêu cầu:
- TypeScript, @playwright/test. Đọc JSON; loop cases; không hardcode test data.
- Selector ưu tiên role/placeholder/text; tab Danh mục, input "Tên danh mục mới", nút "Thêm mới", bảng ID/Tên.
- Web-first assertion; không waitForTimeout. Dùng ≥3 pattern: toHaveURL, toHaveText/toBeVisible, toHaveCount/toContainText, expect.soft.
- Mỗi test độc lập: admin login; category name unique; cleanup category đã tạo trong afterEach/finally; không xóa seed category.
- Test đúng expected SRS, kể cả khi SUT cho tạo tên rỗng. Không hạ expected.
- Chạy thử: npx playwright test tests/23120190_C-FR14-category.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật; không sửa expected, không skip.
- Ghi docs/execution/C-FR14-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
```

Commit: `test(C-FR14): add data-driven admin category spec`

---

### A-G4 – reviewer – Audit A-FR02

```text
Ghi vào log. Generate – A-FR02 G4: audit độc lập spec Login/lockout.
Đọc eshop-sut/README.md (FR-02, FR-22, FR-24, SEC), docs/test-design/A-FR02.md, data/A-FR02.cases.json, tests/23120190_A-FR02-login.spec.ts, pages/LoginPage.ts, docs/execution/A-FR02-debug.md.
Kiểm tra:
1. Coverage: đủ ≥12 case, phủ hết checklist trong test design; case nào thiếu.
2. Selector: CSS class/nth-child/text mơ hồ; đề xuất selector ổn định.
3. Assertion: yếu/thiếu; chỉ check URL; không check message/field type/counter; đủ 3 pattern chưa.
4. Wait: waitForTimeout, race, lockout 30s có đúng không.
5. Data-driven: data hardcode trong spec, dùng chung state, test phụ thuộc thứ tự.
6. Expected: có bị sửa theo SUT không; case nào bị skip/nuốt lỗi.
7. Browser: chỉ chạy Chromium, API không tương thích Firefox/WebKit.
8. Cleanup/isolation: user mới, localStorage, context.
Append docs/review/A-FR02.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
Chỉ ghi vấn đề có bằng chứng; nếu không có, ghi "không phát hiện". Không sửa code.
Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT để chạy official.
```

Commit: `docs(review): audit login spec`

---

### B-G4 – reviewer – Audit B-FR07

```text
Ghi vào log. Generate – B-FR07 G4: audit độc lập spec Giỏ hàng.
Đọc eshop-sut/README.md (FR-07, FR-06, FR-23, FR-24), docs/test-design/B-FR07.md, data/B-FR07.cases.json, tests/23120190_B-FR07-cart.spec.ts, pages/CartPage.ts, docs/execution/B-FR07-debug.md.
Kiểm tra:
1. Coverage: đủ ≥12 case; có đủ empty cart, add, same-product merge, +/- , remove/confirm, total, label, badge, continue shopping, quantity edge.
2. Selector: row theo text có ổn định không; nth-child/CSS class; dialog/alert.
3. Assertion: giá/tổng/quantity có check số thật không; chỉ check visible; đủ 3 pattern chưa.
4. Wait: waitForTimeout, race sau click, dialog.
5. Data-driven: data hardcode, dùng chung giỏ, test phụ thuộc thứ tự.
6. Expected: có bị hạ theo SUT (ví dụ bỏ qua thiếu nút/dialog) không.
7. Browser: localStorage/alert/dialog khác nhau giữa browser.
8. Cleanup/isolation: context mới, giỏ rỗng, login.
Append docs/review/B-FR07.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
Chỉ ghi vấn đề có bằng chứng; không sửa code.
Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT.
```

Commit: `docs(review): audit cart spec`

---

### C-G4 – reviewer – Audit C-FR14

```text
Ghi vào log. Generate – C-FR14 G4: audit độc lập spec Quản lý danh mục.
Đọc eshop-sut/README.md (FR-14, FR-12, FR-22, SEC-02..04), docs/test-design/C-FR14.md, data/C-FR14.cases.json, tests/23120190_C-FR14-category.spec.ts, pages/AdminCategoryPage.ts, docs/execution/C-FR14-debug.md.
Kiểm tra:
1. Coverage: đủ ≥12 case; add/view/delete, empty name, whitespace, duplicate observation, access control, XSS/escape, reload.
2. Selector: tab/input/button/table; text trùng; nth-child.
3. Assertion: có check row mới, count, tên, lỗi; chỉ check URL; đủ 3 pattern chưa.
4. Wait: waitForTimeout, race sau submit, alert.
5. Data-driven: data hardcode, category name trùng, cleanup.
6. Expected: có bị sửa theo SUT (ví dụ chấp nhận tên rỗng) không.
7. Access control: user thường, direct route, API qua UI.
8. Cleanup/isolation: xóa đúng category test, không xóa seed.
Append docs/review/C-FR14.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
Chỉ ghi vấn đề có bằng chứng; không sửa code.
Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT.
```

Commit: `docs(review): audit admin category spec`

---

### A-G5 / B-G5 / C-G5 – task – Fix theo review

Dùng chung mẫu, Manager thay `<FEATURE>` và `<FILE>`:

```text
Ghi vào log. Generate – <FEATURE> G5: fix các finding trong docs/review/<FEATURE>.md.
1. Đọc finding high/medium. Fix đúng vấn đề, không sửa expected, không xóa case fail, không skip.
2. Nếu finding là "expected sai": đối chiếu lại SRS; nếu SRS mơ hồ, ghi GIẢ ĐỊNH vào test design, không tự đổi expected.
3. Nếu finding là selector/wait: thay bằng role/label/text/web-first assertion; bỏ waitForTimeout không cần thiết.
4. Nếu finding là coverage: thêm case vào spec + data, giữ ≥12 case.
5. Chạy lại: npx playwright test <FILE> --project=chromium --reporter=line. Cập nhật docs/execution/<FEATURE>-debug.md.
6. Ghi lại finding nào đã fix, finding nào giữ nguyên kèm lý do.
Xong khi: high/medium fix xong hoặc documented; spec vẫn ≥12 case automated; không lỗi kỹ thuật; không sửa report.
```

Commit: `test(<FEATURE>): fix review findings`

---

### G6 – reviewer – Audit chéo trước official run

```text
Ghi vào log. Generate – G6: audit chéo 3 feature trước khi chạy official.
Đọc agent.md, PLAN_HW04.md, 3 spec, 3 data, 3 review, playwright.config.ts, fixtures/runInfo.ts.
Kiểm tra:
1. Đủ 3 feature, mỗi feature ≥12 test **automated**; tổng ≥36.
2. Data-driven: không có mảng/object test data hardcode trong spec; data JSON hợp lệ.
3. ≥3 assertion pattern; liệt kê pattern nào dùng ở đâu.
4. 3 project browser; metadata "Run by: 23120190"; fixture annotation Run by + Run at ISO.
5. Không có waitForTimeout tùy tiện; lockout 30s có timeout đủ.
6. Không có test phụ thuộc thứ tự; cleanup category; context mới.
7. Không có expected bị sửa theo SUT; không skip/nuốt lỗi.
8. Không có file nào trong reports/ bị agent tạo.
9. Commit plan đủ ≥8 commit đụng .spec.ts.
Output docs/review/final-checklist.md: bảng mục | PASS/FAIL | bằng chứng | việc cần làm.
Xong khi: mọi mục PASS hoặc có việc cần làm rõ; kết luận SẴN SÀNG CHẠY OFFICIAL.
```

Commit: `docs(review): final pre-run checklist`

---

### 🧑 Bước cuối – NGƯỜI DÙNG

Manager dừng và báo:

> Đã xong test design + script cho 3 feature. Bạn cần tự review:
> 1. Đọc `docs/test-design/*.md`, `docs/review/*.md`, mở 3 spec.
> 2. Chạy thử Chromium nếu muốn; kiểm tra test nào fail vì bug SUT, test nào fail vì script.
> 3. Điền **Human review** cho các entry mới trong `report/AI_LOG.md`.
> 4. Xác nhận ≥12 case/feature và ≥3 assertion pattern.
>
> Sau đó chuyển sang `PROMPTS_EXECUTE.md` để chạy official 9 report.
