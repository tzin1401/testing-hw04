# AI Audit Log – HW04 Automation Testing

Sinh viên 23120190. Quy tắc ghi: xem [`agent.md`](../agent.md) mục 1.

- Chỉ ghi entry khi prompt có cụm **"ghi vào log"**.
- Nối thêm entry mới; không sửa/xóa entry cũ.
- Không tự điền mục **Human review**.
- Thời gian lấy bằng `date "+%Y-%m-%d %H:%M"`.

---

## #1 – 2026-12-12 21:34 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – G0 (setup + recon)
- **Prompt:**
  > Generate – G0: setup SUT và khảo sát 3 feature trước khi thiết kế test.
  > 1. Kiểm tra môi trường: Node, npm, git, Playwright. Nếu chưa có eshop-sut/ thì clone https://github.com/ttbhanh/eshop-sut vào hw04/eshop-sut. Ghi commit hash SUT.
  > 2. Cài dependency backend, frontend-web, frontend-admin. Seed DB bằng node database.js. Khởi động 3 server ở background; kiểm tra http://localhost:3000/api/products, http://localhost:5173, http://localhost:5174.
  > 3. Với mỗi feature, khảo sát:
  >    - Route/màn hình và điều kiện đăng nhập.
  >    - Input/button/table/message quan trọng.
  >    - Selector ổn định nên dùng: role, label, placeholder, text; tránh CSS class/nth-child nếu có thể.
  >    - Dữ liệu seed cần dùng (sản phẩm ID nào, category nào, tài khoản nào).
  >    - Những điểm dễ flaky (chờ network, alert, dialog, localStorage).
  > 4. Ghi docs/recon.md: baseline commit, lệnh chạy, bảng route/selector/data cho từng feature, ghi chú SRS mơ hồ. Chụp screenshot recon vào docs/recon/ (không phải evidence chính thức).
  > 5. Khởi tạo package.json và cài @playwright/test; cài browsers: npx playwright install --with-deps chromium firefox webkit.
  > Xong khi: SUT chạy được; docs/recon.md có baseline + bảng selector/route/data cho 3 feature; npx playwright --version chạy được; không sửa code SUT.
- **AI output:**
  > - Copy SUT từ HW02 sang `hw04/eshop-sut`, ghi baseline `85af3ba875c88283615e22cb108f13e2fccaf0e9`; không sửa code SUT.
  > - Seed DB, chạy 3 server nền; backend/web/admin đều trả 200. Cài `@playwright/test` 1.66.0 + Chromium/Firefox/WebKit.
  > - WebKit thiếu 5 lib host; đã dùng gói `.deb` copy vào bundle Playwright và xác nhận WebKit mở được web.
  > - Tạo `docs/recon.md`: môi trường, route, selector, dữ liệu seed, điểm flaky, 15 quan sát thực tế (login +2/lock 180s, email type=text, cart nuốt click đầu/không merge/không +- /không confirm/không minh họa, category cho phép tên rỗng).
  > - Tạo 6 ảnh recon trong `docs/recon/`.
  > - Chưa tạo spec, chưa chạy official, chưa tạo `reports/`.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #2 – 2026-12-13 13:13 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – A-FR02 G1
- **Prompt:**
  > Generate – A-FR02 G1: thiết kế test case cho Đăng nhập và khóa tài khoản (Web).
  > Đọc eshop-sut/README.md phần FR-02, FR-22, FR-24, SEC-01..SEC-07; đọc docs/recon.md. Không đọc code backend để lấy expected.
  > Tạo docs/test-design/A-FR02.md gồm:
  > 1. Bảng requirement ID (A-R01, A-R02, ...) trích SRS: yêu cầu, expected, nguồn (FR-xx/SEC-xx), chỗ mơ hồ.
  > 2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (email/password/số lần sai/wait), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
  >    Bắt buộc phủ:
  >    - Đăng nhập đúng.
  >    - Sai mật khẩu lần 1, lần 2: chưa khóa.
  >    - Sai lần 3: khóa 30 giây.
  >    - Đúng trong lúc khóa: bị từ chối.
  >    - Sau >30 giây: đăng nhập đúng thành công.
  >    - Email sai format: bị chặn/không gửi request (FR-02 yêu cầu type=email).
  >    - Email rỗng, password rỗng.
  >    - Email không tồn tại: lỗi chung, không lộ tài khoản.
  >    - Thông báo khóa không lộ chi tiết nguyên nhân.
  >    - Password field không hiển thị plaintext (FR-22).
  >    - Counter tăng đúng 1 mỗi lần sai (theo SRS).
  > 3. Bảng data-driven: cột cho JSON (caseId, email, password, wrongAttempts, waitMs, expectedUrl, expectedMessage, expectedFieldType...).
  > 4. Ghi chú AI: chỗ SRS mơ hồ, case nào không tự động hóa được và vì sao.
  > Không sinh code Playwright ở bước này. Không lấy expected từ code SUT.
  > Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
- **AI output:**
  > - Tạo `docs/test-design/A-FR02.md`: 12 requirement (A-R01..A-R12), **14 test case automated** (A01–A14), đủ positive/negative/edge.
  > - Phủ đủ danh sách bắt buộc: login đúng, sai 1/2 chưa khóa, sai 3 khóa, đúng trong lúc khóa bị chối, sau 31s thành công, email sai format/rỗng, password rỗng, email không tồn tại, message khóa generic, password `type=password`, counter reset sau login.
  > - Có bảng data JSON 12 trường, bảng assertion pattern, ghi chú SRS mơ hồ và case chậm 31 giây.
  > - Không sinh code Playwright, không lấy expected từ code SUT.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #3 – 2026-12-13 13:13 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – B-FR07 G1
- **Prompt:**
  > Generate – B-FR07 G1: thiết kế test case cho Giỏ hàng (Web).
  > Đọc eshop-sut/README.md phần FR-07, FR-06, FR-23, FR-24, SEC computer; đọc docs/recon.md. Không đọc code backend để lấy expected.
  > Tạo docs/test-design/B-FR07.md gồm:
  > 1. Bảng requirement ID (B-R01, ...) trích SRS: yêu cầu, expected, nguồn, chỗ mơ hồ.
  > 2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (product, quantity, thao tác), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
  >    Bắt buộc phủ:
  >    - Giỏ rỗng: thông báo + hình minh họa.
  >    - Thêm 1 sản phẩm: hiện trong giỏ, đúng giá/số lượng.
  >    - Thêm cùng sản phẩm lần 2: tăng quantity, không tạo dòng mới.
  >    - Nút + tăng quantity; nút - giảm quantity.
  >    - Quantity tối thiểu 1 (không âm/0).
  >    - Xóa sản phẩm: có dialog xác nhận; hủy dialog thì sản phẩm còn.
  >    - Tổng tiền = giá × quantity; thành tiền từng dòng đúng.
  >    - Nhãn đúng "Tổng cộng" (không phải "Tổng tạm tính").
  >    - Nút "Tiếp tục mua sắm" quay về trang chủ.
  >    - Badge số lượng trên navbar.
  >    - Quantity 0/âm/số thập phân bị chặn (FR-06).
  > 3. Bảng data-driven: cột cho JSON (caseId, productId, quantity, action, expectedRowCount, expectedTotal, expectedLabel...).
  > 4. Ghi chú AI: SRS không nói rõ điểm nào (ví dụ lưu giỏ qua reload, max quantity); case nào không tự động hóa được.
  > Không sinh code Playwright ở bước này. Không hạ expected chỉ vì SUT có thể thiếu nút/dialog.
  > Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
- **AI output:**
  > - Tạo `docs/test-design/B-FR07.md`: 14 requirement (B-R01..B-R14), **14 test case automated** (B01–B14), đủ positive/negative/edge.
  > - Phủ đủ danh sách bắt buộc: empty state + illustration, thêm 1, merge quantity, +/- , min 1, dialog hủy/đồng ý, thành tiền, nhãn "Tổng cộng", "Tiếp tục mua sắm", badge, quantity 0/âm/thập phân.
  > - Thêm case B14 kiểm tiêu đề cột đúng SRS (`Đơn giá`), B02 kiểm riêng click đầu; helper setup click tối đa 2 lần để cô lập bug.
  > - Ghi rõ SRS không quy định persist reload/max quantity/nội dung dialog; không test các điểm đó.
  > - Không sinh code Playwright, không hạ expected theo SUT.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #4 – 2026-12-13 13:13 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – C-FR14 G1
- **Prompt:**
  > Generate – C-FR14 G1: thiết kế test case cho Quản lý danh mục (Admin).
  > Đọc eshop-sut/README.md phần FR-14, FR-12, FR-22, SEC-02, SEC-03, SEC-04; đọc docs/recon.md. Không đọc code backend để lấy expected.
  > Tạo docs/test-design/C-FR14.md gồm:
  > 1. Bảng requirement ID (C-R01, ...) trích SRS: yêu cầu, expected, nguồn, chỗ mơ hồ.
  > 2. 12–14 test case, trong đó **≥12 case automatable**, chia positive/negative/edge. Mỗi case có: ID, loại, requirement, mục đích, precondition, data (tên category), steps, expected UI cụ thể, assertion pattern dự kiến, automatable?. Case không automate được ghi rõ và bổ sung case khác.
  >    Bắt buộc phủ:
  >    - Admin login và mở tab Danh mục.
  >    - Danh sách category hiển thị ID + tên.
  >    - Thêm category tên hợp lệ: xuất hiện trong danh sách.
  >    - Tên rỗng: không tạo, có lỗi.
  >    - Tên chỉ khoảng trắng: không tạo.
  >    - Tên trùng: ghi observation (SRS không cấm).
  >    - Xóa category: biến mất khỏi danh sách; chỉ xóa đúng category được chọn.
  >    - User thường không vào được Admin UI.
  >    - User thường không vào được route admin trực tiếp (FR-12, kiểm qua UI).
  >    - Tên có ký tự đặc biệt/HTML: hiển thị an toàn (SEC-04).
  >    - Tên dài: ghi observation nếu SRS không giới hạn.
  >    - Category mới xuất hiện sau reload.
  > 3. Bảng data-driven: cột cho JSON (caseId, categoryName, role, action, expectedCount, expectedVisible, expectedError...).
  > 4. Ghi chú AI: SRS chỉ cho thêm/xem/xóa (không sửa); chỗ mơ hồ; case nào không tự động hóa được.
  > Không sinh code Playwright ở bước này. Không lấy expected từ code SUT.
  > Xong khi: file có ≥12 TC automated, đủ positive/negative/edge, mỗi expected có nguồn SRS, có bảng data.
- **AI output:**
  > - Tạo `docs/test-design/C-FR14.md`: 14 requirement (C-R01..C-R14), **14 test case automated** (C01–C14), trong đó 12 case oracle chặt + 2 observation (trùng tên, tên dài).
  > - Phủ đủ danh sách bắt buộc: admin login/tab, list ID+tên, thêm, rỗng, khoảng trắng, trùng, xóa, xóa đúng dòng, user chặn UI, user token vào route trực tiếp, HTML safe, tên dài, reload.
  > - C11 mô phỏng user gán JWT vào `adminToken` để kiểm FR-12/SEC-03; expected không thấy dữ liệu admin.
  > - Ghi rõ SRS không yêu cầu sửa/dialog xóa; không test để tránh bịa bug.
  > - Không sinh code Playwright, không lấy expected từ code SUT.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #5 – 2026-12-13 16:25 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – G2 (data JSON cho 3 feature)
- **Prompt:**
  > Generate – G2: tạo data-driven JSON cho 3 feature từ docs/test-design/.
  > Tạo:
  > - data/A-FR02.cases.json
  > - data/B-FR07.cases.json
  > - data/C-FR14.cases.json
  > Schema chung:
  > {
  >   "feature": "<A-FR02|B-FR07|C-FR14>",
  >   "cases": [
  >     {
  >       "id": "<ID>",
  >       "title": "<mô tả ngắn>",
  >       "type": "positive|negative|edge",
  >       "requirement": "FR-xx",
  >       "data": { ... input ... },
  >       "expected": {
  >         "url": "...", "visibleText": "...", "count": 0,
  >         "value": "...", "message": "...", "assertion": "url|text|count|value|soft|poll"
  >       }
  >     }
  >   ]
  > }
  > Quy tắc:
  > - Mọi input/expected lấy từ docs/test-design, không tự thêm case mới.
  > - Dùng placeholder {unique} cho email/tên category; không hardcode timestamp.
  > - Không đưa token/password seed vào JSON nếu không cần; helper đọc từ biến môi trường.
  > - Mỗi feature ≥12 case; tổng ≥36.
  > - Đảm bảo có đủ ít nhất 3 assertion pattern trong toàn suite (url, text/visible, count/value, soft/poll).
  > - Không hardcode test data trong spec; spec chỉ đọc JSON.
  > Kiểm tra bằng node -e "JSON.parse(require('fs').readFileSync(...))" cho cả 3 file.
  > Xong khi: 3 file JSON hợp lệ, số case khớp test design, có đủ 3 assertion pattern.
- **AI output:**
  > - Tạo 3 file: `data/A-FR02.cases.json` (14 case), `data/B-FR07.cases.json` (14), `data/C-FR14.cases.json` (14) — tổng 42 case, khớp test design.
  > - Schema có `feature`, `cases`, `id`, `title`, `type`, `requirement`, `data`, `expected`; thêm `requirementRef` để trace về A-R/B-R/C-R.
  > - Dùng `{unique}` cho email/category; không chứa mật khẩu seed (admin/user dùng `account` để helper đọc env).
  > - Assertion pattern toàn suite: `url, text, count, value, soft, poll`.
  > - Đã validate cả 3 file bằng `JSON.parse`; không thiếu field, không trùng ID, không sai type.
  > - Không sinh code Playwright, không hardcode test data trong spec.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #6 – 2026-12-13 16:51 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – A-FR02 G3 (Playwright spec Login/lockout)
- **Prompt:**
  > Generate – A-FR02 G3: sinh Playwright spec + page object cho Login/lockout.
  > Input: docs/test-design/A-FR02.md, data/A-FR02.cases.json, docs/recon.md.
  > Tạo:
  > - tests/23120190_A-FR02-login.spec.ts
  > - pages/LoginPage.ts
  > - fixtures/runInfo.ts (nếu chưa có)
  > Yêu cầu:
  > - TypeScript, @playwright/test. Đọc JSON bằng fs; loop cases; không hardcode test data.
  > - Selector ưu tiên role/label/placeholder/text; tránh CSS class/nth-child. Nếu buộc dùng, comment lý do.
  > - Web-first assertion; không waitForTimeout trừ test chờ khóa 30s (dùng test.setTimeout(60000)).
  > - Dùng ≥3 assertion pattern: expect(page).toHaveURL, expect(locator).toHaveText/toBeVisible, expect(locator).toHaveAttribute/toHaveValue, expect.soft.
  > - Mỗi test độc lập: tạo user mới qua API helper với email unique; context mới; xóa localStorage trước test.
  > - Không sửa expected cho khớp SUT. Test fail là evidence.
  > - Chạy thử: npx playwright test tests/23120190_A-FR02-login.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật (selector sai, timeout, import); không sửa expected, không skip.
  > - Ghi docs/execution/A-FR02-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
  > Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
- **AI output:**
  > - Tạo `tests/23120190_A-FR02-login.spec.ts` (14 case đọc từ JSON), `pages/LoginPage.ts`, `fixtures/runInfo.ts` (annotation `Run by: 23120190` + `Run at` ISO).
  > - Thêm helper dùng chung: `helpers/data.ts` (`loadCases`, `withUnique`, `uniqueToken`), `helpers/api.ts` (register/login), `playwright.config.ts` (3 project Chromium/Firefox/WebKit).
  > - Selector: `form input` theo thứ tự + `getByRole('button', { name: 'Sign In' })`; comment lý do label không gắn `htmlFor`.
  > - Assertion: `toHaveURL`, `toContainText/toBeVisible`, `toHaveAttribute`, `toHaveCount`, `expect.soft`; không `waitForTimeout` trừ A06 chờ 31 giây.
  > - Chạy Chromium: **9 pass / 5 fail** (A03, A06, A07, A12, A13). Không sửa expected, không skip; 5 fail là bug SUT (bộ đếm +2, khóa 180s, `type=text`, không reset counter).
  > - Ghi `docs/execution/A-FR02-debug.md`; không tạo HTML report, không sửa `reports/`.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #7 – 2026-12-13 16:51 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – B-FR07 G3 (Playwright spec Giỏ hàng)
- **Prompt:**
  > Generate – B-FR07 G3: sinh Playwright spec + page object cho Giỏ hàng.
  > Input: docs/test-design/B-FR07.md, data/B-FR07.cases.json, docs/recon.md.
  > Tạo:
  > - tests/23120190_B-FR07-cart.spec.ts
  > - pages/CartPage.ts
  > Yêu cầu:
  > - TypeScript, @playwright/test. Đọc JSON; loop cases; không hardcode test data.
  > - Selector ưu tiên role/label/text; bảng giỏ dùng row theo tên sản phẩm, không dùng nth-child mơ hồ.
  > - Web-first assertion; không waitForTimeout. Dùng ≥3 pattern: toHaveURL, toHaveText/toBeVisible, toHaveCount/toHaveValue, expect.soft.
  > - Mỗi test độc lập: context mới; login user qua UI hoặc helper; giỏ bắt đầu rỗng; không dùng chung state.
  > - Test đúng expected SRS, kể cả khi SUT thiếu nút +/- hoặc dialog xác nhận. Không hạ expected.
  > - Chạy thử: npx playwright test tests/23120190_B-FR07-cart.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật; không sửa expected, không skip.
  > - Ghi docs/execution/B-FR07-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
  > Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
- **AI output:**
  > - Tạo `tests/23120190_B-FR07-cart.spec.ts` (14 case từ JSON), `pages/CartPage.ts`.
  > - Điều hướng SPA (link header/logo), không reload; helper `addUntilFeedback()` click tối đa 2 lần và chờ nút reset; B02 click đúng 1 lần để lộ bug nuốt click.
  > - Assertion: `toHaveURL`, `toContainText`, `toHaveCount`, `toHaveAttribute`, `expect.soft`, `expect.poll`; B09/B10 bắt `dialog` event.
  > - Chạy Chromium: **1 pass / 13 fail** (chỉ B07 pass). Các fail khớp recon: thiếu hình minh họa, nuốt click đầu, không merge, không +/- , không dialog, sai nhãn tổng, sai link, không badge, không validate quantity, sai tiêu đề `Giá`.
  > - Không sửa expected, không skip; ghi `docs/execution/B-FR07-debug.md`; không tạo HTML report.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #8 – 2026-12-13 16:51 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Generate – C-FR14 G3 (Playwright spec Quản lý danh mục)
- **Prompt:**
  > Generate – C-FR14 G3: sinh Playwright spec + page object cho Quản lý danh mục.
  > Input: docs/test-design/C-FR14.md, data/C-FR14.cases.json, docs/recon.md.
  > Tạo:
  > - tests/23120190_C-FR14-category.spec.ts
  > - pages/AdminCategoryPage.ts
  > Yêu cầu:
  > - TypeScript, @playwright/test. Đọc JSON; loop cases; không hardcode test data.
  > - Selector ưu tiên role/placeholder/text; tab Danh mục, input "Tên danh mục mới", nút "Thêm mới", bảng ID/Tên.
  > - Web-first assertion; không waitForTimeout. Dùng ≥3 pattern: toHaveURL, toHaveText/toBeVisible, toHaveCount/toContainText, expect.soft.
  > - Mỗi test độc lập: admin login; category name unique; cleanup category đã tạo trong afterEach/finally; không xóa seed category.
  > - Test đúng expected SRS, kể cả khi SUT cho tạo tên rỗng. Không hạ expected.
  > - Chạy thử: npx playwright test tests/23120190_C-FR14-category.spec.ts --project=chromium --reporter=line. Chỉ sửa lỗi kỹ thuật; không sửa expected, không skip.
  > - Ghi docs/execution/C-FR14-debug.md: số test, pass/fail, lỗi, screenshot nếu có. Không tạo HTML report.
  > Xong khi: spec chạy hết case trên chromium, không lỗi cú pháp; debug log có pass/fail; data không nằm trong spec.
- **AI output:**
  > - Tạo `tests/23120190_C-FR14-category.spec.ts` (14 case từ JSON), `pages/AdminCategoryPage.ts`.
  > - Cleanup 2 lớp: `beforeEach` xóa category rác của test cũ, `afterEach` xóa mọi ID mới so với baseline qua API; không đụng 3 seed.
  > - C07/C13 ghi kết quả observation vào annotation; C11 dùng `addInitScript` gán user JWT vào `adminToken`.
  > - Chạy Chromium: **11 pass / 3 fail** (C05, C06, C11). Fail đúng bug: tạo tên rỗng/whitespace, user token đọc được dữ liệu admin.
  > - Sửa lỗi kỹ thuật: mở lại tab sau reload, chờ dòng A trước khi thêm B, đếm `before` thay vì delta -1.
  > - Ghi `docs/execution/C-FR14-debug.md`; không tạo HTML report.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #9 – 2026-12-13 16:57 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Review – A-FR02 G4 (audit độc lập spec Login/lockout)
- **Prompt:**
  > Generate – A-FR02 G4: audit độc lập spec Login/lockout.
  > Đọc eshop-sut/README.md (FR-02, FR-22, FR-24, SEC), docs/test-design/A-FR02.md, data/A-FR02.cases.json, tests/23120190_A-FR02-login.spec.ts, pages/LoginPage.ts, docs/execution/A-FR02-debug.md.
  > Kiểm tra:
  > 1. Coverage: đủ ≥12 case, phủ hết checklist trong test design; case nào thiếu.
  > 2. Selector: CSS class/nth-child/text mơ hồ; đề xuất selector ổn định.
  > 3. Assertion: yếu/thiếu; chỉ check URL; không check message/field type/counter; đủ 3 pattern chưa.
  > 4. Wait: waitForTimeout, race, lockout 30s có đúng không.
  > 5. Data-driven: data hardcode trong spec, dùng chung state, test phụ thuộc thứ tự.
  > 6. Expected: có bị sửa theo SUT không; case nào bị skip/nuốt lỗi.
  > 7. Browser: chỉ chạy Chromium, API không tương thích Firefox/WebKit.
  > 8. Cleanup/isolation: user mới, localStorage, context.
  > Append docs/review/A-FR02.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
  > Chỉ ghi vấn đề có bằng chứng; nếu không có, ghi "không phát hiện". Không sửa code.
  > Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT để chạy official.
- **AI output:**
  > - Tạo `docs/review/A-FR02.md`: 3 Medium + 3 Low, kết luận **CHƯA ĐẠT**.
  > - Medium: `loginResponse` timeout 2s + catch null (race); A13 dùng `page.goto('/login')` khi đang đăng nhập thay vì logout; A12 kiểm plaintext bằng `getByText` nên không thấy `input.value`.
  > - Low: A06 chờ 31s chỉ dư 1s; A12 hardcode `password` thay vì `expected.fieldType`; user test không được dọn.
  > - Coverage 14/14, expected không bị hạ, 5 fail giữ nguyên. Không sửa code, không tạo report.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #10 – 2026-12-13 16:57 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Review – B-FR07 G4 (audit độc lập spec Giỏ hàng)
- **Prompt:**
  > Generate – B-FR07 G4: audit độc lập spec Giỏ hàng.
  > Đọc eshop-sut/README.md (FR-07, FR-06, FR-23, FR-24), docs/test-design/B-FR07.md, data/B-FR07.cases.json, tests/23120190_B-FR07-cart.spec.ts, pages/CartPage.ts, docs/execution/B-FR07-debug.md.
  > Kiểm tra:
  > 1. Coverage: đủ ≥12 case; có đủ empty cart, add, same-product merge, +/- , remove/confirm, total, label, badge, continue shopping, quantity edge.
  > 2. Selector: row theo text có ổn định không; nth-child/CSS class; dialog/alert.
  > 3. Assertion: giá/tổng/quantity có check số thật không; chỉ check visible; đủ 3 pattern chưa.
  > 4. Wait: waitForTimeout, race sau click, dialog.
  > 5. Data-driven: data hardcode, dùng chung giỏ, test phụ thuộc thứ tự.
  > 6. Expected: có bị hạ theo SUT (ví dụ bỏ qua thiếu nút/dialog) không.
  > 7. Browser: localStorage/alert/dialog khác nhau giữa browser.
  > 8. Cleanup/isolation: context mới, giỏ rỗng, login.
  > Append docs/review/B-FR07.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
  > Chỉ ghi vấn đề có bằng chứng; không sửa code.
  > Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT.
- **AI output:**
  > - Tạo `docs/review/B-FR07.md`: 2 High + 2 Medium + 2 Low, kết luận **CHƯA ĐẠT**.
  > - High: B06 dùng `click({ trial: true })` nên không thực sự bấm nút `-`; B13 biến `min/step` thành oracle cứng và bỏ qua `invalidQuantities`.
  > - Medium: B02 chỉ nhận feedback nút `Đã thêm` (SRS cho phép toast/badge); B03 hard-assert số dòng nên mất evidence quantity/thành tiền.
  > - Low: đọc `dialogSeen` ngay sau click; badge B12 dùng locator quá rộng.
  > - Coverage 14/14, không hạ expected, 13 fail giữ nguyên. Không sửa code, không tạo report.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #11 – 2026-12-13 16:57 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Review – C-FR14 G4 (audit độc lập spec Quản lý danh mục)
- **Prompt:**
  > Generate – C-FR14 G4: audit độc lập spec Quản lý danh mục.
  > Đọc eshop-sut/README.md (FR-14, FR-12, FR-22, SEC-02..04), docs/test-design/C-FR14.md, data/C-FR14.cases.json, tests/23120190_C-FR14-category.spec.ts, pages/AdminCategoryPage.ts, docs/execution/C-FR14-debug.md.
  > Kiểm tra:
  > 1. Coverage: đủ ≥12 case; add/view/delete, empty name, whitespace, duplicate observation, access control, XSS/escape, reload.
  > 2. Selector: tab/input/button/table; text trùng; nth-child.
  > 3. Assertion: có check row mới, count, tên, lỗi; chỉ check URL; đủ 3 pattern chưa.
  > 4. Wait: waitForTimeout, race sau submit, alert.
  > 5. Data-driven: data hardcode, category name trùng, cleanup.
  > 6. Expected: có bị sửa theo SUT (ví dụ chấp nhận tên rỗng) không.
  > 7. Access control: user thường, direct route, API qua UI.
  > 8. Cleanup/isolation: xóa đúng category test, không xóa seed.
  > Append docs/review/C-FR14.md: bảng ID | severity | vấn đề | bằng chứng (file:line) | vì sao AI bỏ sót | cách sửa.
  > Chỉ ghi vấn đề có bằng chứng; không sửa code.
  > Xong khi: bảng có finding high/medium; kết luận ĐẠT/CHƯA ĐẠT.
- **AI output:**
  > - Tạo `docs/review/C-FR14.md`: 2 High + 2 Medium + 2 Low, kết luận **CHƯA ĐẠT**.
  > - High: C10 lấy alert `Bạn không phải là admin!` từ recon làm oracle (SRS chỉ yêu cầu admin-only); C13 observation nhưng hard-assert `toHaveCount(1)`.
  > - Medium: C11 không kiểm users/orders bị lộ; C11 đặt assertion bảng danh mục trong `if` nên có thể bỏ qua.
  > - Low: C01/C02 phụ thuộc đúng 3 dòng seed; C05/C06 timeout 5s.
  > - Coverage 14/14, cleanup qua API không xóa seed, 3 fail giữ nguyên. Không sửa code, không tạo report.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #12 – 2026-12-13 17:50 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Fix review – A-FR02 G5
- **Prompt:**
  > Generate – A-FR02 G5: fix các finding trong docs/review/A-FR02.md.
  > 1. Đọc finding high/medium. Fix đúng vấn đề, không sửa expected, không xóa case fail, không skip.
  > 2. Nếu finding là "expected sai": đối chiếu lại SRS; nếu SRS mơ hồ, ghi GIẢ ĐỊNH vào test design, không tự đổi expected.
  > 3. Nếu finding là selector/wait: thay bằng role/label/text/web-first assertion; bỏ waitForTimeout không cần thiết.
  > 4. Nếu finding là coverage: thêm case vào spec + data, giữ ≥12 case.
  > 5. Chạy lại: npx playwright test tests/23120190_A-FR02-login.spec.ts --project=chromium --reporter=line. Cập nhật docs/execution/A-FR02-debug.md.
  > 6. Ghi lại finding nào đã fix, finding nào giữ nguyên kèm lý do.
  > Xong khi: high/medium fix xong hoặc documented; spec vẫn ≥12 case automated; không lỗi kỹ thuật; không sửa report.
- **AI output:**
  > - Fix AF-01..AF-05: bỏ timeout 2s/catch null, thêm `LoginPage.logout()` cho A13, A12 đọc `input.value`, A06 chờ 33s, dùng `expected.fieldType`.
  > - AF-06 (dọn user API) giữ nguyên, ghi lý do trong debug log.
  > - Chạy lại Chromium: 9 pass / 5 fail (A03, A06, A07, A12, A13) — vẫn là bug thật. A13 dừng ở lần đúng đầu vì SUT khóa sau 2 lần sai (bộ đếm +2, khóa 180s).
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #13 – 2026-12-13 17:50 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Fix review – B-FR07 G5
- **Prompt:**
  > Generate – B-FR07 G5: fix các finding trong docs/review/B-FR07.md.
  > 1. Đọc finding high/medium. Fix đúng vấn đề, không sửa expected, không xóa case fail, không skip.
  > 2. Nếu finding là "expected sai": đối chiếu lại SRS; nếu SRS mơ hồ, ghi GIẢ ĐỊNH vào test design, không tự đổi expected.
  > 3. Nếu finding là selector/wait: thay bằng role/label/text/web-first assertion; bỏ waitForTimeout không cần thiết.
  > 4. Nếu finding là coverage: thêm case vào spec + data, giữ ≥12 case.
  > 5. Chạy lại: npx playwright test tests/23120190_B-FR07-cart.spec.ts --project=chromium --reporter=line. Cập nhật docs/execution/B-FR07-debug.md.
  > 6. Ghi lại finding nào đã fix, finding nào giữ nguyên kèm lý do.
  > Xong khi: high/medium fix xong hoặc documented; spec vẫn ≥12 case automated; không lỗi kỹ thuật; không sửa report.
- **AI output:**
  > - Fix BF-01..BF-06: B06 click thật nút `-`; B13 loop 0/-1/1.5, bỏ oracle `min/step`; B02 chấp nhận toast/badge/nút; B03 soft assert giữ evidence; B09/B10 chờ dialog tường minh; B12 scope badge vào link giỏ.
  > - Chạy lại Chromium: 1 pass / 13 fail (chỉ B07 pass). B13 phát hiện SUT nhận quantity 0 và tạo dòng `0 ₫`; B06 xác nhận không có nút `-`; B09/B10 xác nhận không có dialog.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #14 – 2026-12-13 17:50 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Fix review – C-FR14 G5
- **Prompt:**
  > Generate – C-FR14 G5: fix các finding trong docs/review/C-FR14.md.
  > 1. Đọc finding high/medium. Fix đúng vấn đề, không sửa expected, không xóa case fail, không skip.
  > 2. Nếu finding là "expected sai": đối chiếu lại SRS; nếu SRS mơ hồ, ghi GIẢ ĐỊNH vào test design, không tự đổi expected.
  > 3. Nếu finding là selector/wait: thay bằng role/label/text/web-first assertion; bỏ waitForTimeout không cần thiết.
  > 4. Nếu finding là coverage: thêm case vào spec + data, giữ ≥12 case.
  > 5. Chạy lại: npx playwright test tests/23120190_C-FR14-category.spec.ts --project=chromium --reporter=line. Cập nhật docs/execution/C-FR14-debug.md.
  > 6. Ghi lại finding nào đã fix, finding nào giữ nguyên kèm lý do.
  > Xong khi: high/medium fix xong hoặc documented; spec vẫn ≥12 case automated; không lỗi kỹ thuật; không sửa report.
- **AI output:**
  > - Fix CF-01..CF-04, CF-06: C10 bỏ oracle alert text; C13 observation dùng annotation; C11 kiểm response users/orders + DOM + bỏ `if` bảo mật; C05/C06 timeout 10s.
  > - CF-05 (3 dòng seed) giữ nguyên, official run phải reseed DB.
  > - Chạy lại Chromium: 11 pass / 3 fail (C05, C06, C11). C11 phát hiện `/api/admin/users` và `/api/admin/orders` trả 200 với token user.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #15 – 2026-12-13 18:02 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Review – G6 (audit chéo 3 feature trước official)
- **Prompt:**
  > Generate – G6: audit chéo 3 feature trước khi chạy official.
  > Đọc agent.md, PLAN_HW04.md, 3 spec, 3 data, 3 review, playwright.config.ts, fixtures/runInfo.ts.
  > Kiểm tra:
  > 1. Đủ 3 feature, mỗi feature ≥12 test automated; tổng ≥36.
  > 2. Data-driven: không có mảng/object test data hardcode trong spec; data JSON hợp lệ.
  > 3. ≥3 assertion pattern; liệt kê pattern nào dùng ở đâu.
  > 4. 3 project browser; metadata "Run by: 23120190"; fixture annotation Run by + Run at ISO.
  > 5. Không có waitForTimeout tùy tiện; lockout 30s có timeout đủ.
  > 6. Không có test phụ thuộc thứ tự; cleanup category; context mới.
  > 7. Không có expected bị sửa theo SUT; không skip/nuốt lỗi.
  > 8. Không có file nào trong reports/ bị agent tạo.
  > 9. Commit plan đủ ≥8 commit đụng .spec.ts.
  > Output docs/review/final-checklist.md: bảng mục | PASS/FAIL | bằng chứng | việc cần làm.
  > Xong khi: mọi mục PASS hoặc có việc cần làm rõ; kết luận SẴN SÀNG CHẠY OFFICIAL.
- **AI output:**
  > - Tạo `docs/review/final-checklist.md`: 7/9 mục PASS, 2 mục FAIL.
  > - FAIL #2 (Low): A13 hardcode `Chào, QA Login`, C11 hardcode `admin@eshop.com` thay vì data/hằng số.
  > - FAIL #9: mới có 6/8 commit đụng `.spec.ts`; cần +2 commit trước khi nộp.
  > - PASS: 42 case automated (126 test/3 browser), 4 nhóm assertion, 3 browser + metadata + annotation, chỉ 1 `waitForTimeout` có lý do, cleanup C qua API, data không bị sửa từ G2, không có `reports/`.
  > - Kết luận: **SẴN SÀNG CHẠY OFFICIAL**, chưa sẵn sàng nộp cho tới khi có X0 script và +2 commit spec.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #16 – 2026-12-14 03:14 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Execute – X4 (tổng hợp kết quả official 9 lượt)
- **Prompt:**
  > Execute – X4: tổng hợp kết quả official từ reports/.
  > 1. Kiểm tra đủ 9 cặp index.html + results.json. Thiếu thì dừng, báo người dùng.
  > 2. Đọc từng results.json (Playwright JSON reporter). Ghi docs/execution/summary.md:
  >    - Bảng 9 dòng: feature | browser | tests | passed | failed | skipped | duration | report path.
  >    - Tổng theo feature và toàn suite.
  >    - Danh sách fail: test ID | title | expected (từ test design) | actual/error | screenshot path.
  > 3. Đối chiếu với docs/execution/<FEATURE>-triage.md; cập nhật phân loại nếu cần.
  > 4. KHÔNG sửa report, KHÔNG chạy lại test, KHÔNG bịa số.
  > Xong khi: bảng đủ 9 dòng, số liệu khớp JSON, danh sách fail đầy đủ.
- **AI output:**
  > - Đủ 9/9 report + JSON (chạy 02:30–02:47 ngày 14/12); tạo `docs/execution/summary.md`.
  > - Tổng: **126 lượt test, 63 pass / 63 fail, 0 skip**; mỗi browser giống hệt (A 9/5, B 1/13, C 11/3), `flaky = 0`.
  > - 21 case fail, lặp ở 3 browser; bảng có kỳ vọng lấy từ test design, lỗi thật từ JSON và đường dẫn screenshot (đã kiểm đủ 63 ảnh).
  > - Cập nhật test design A12/B13 cho khớp oracle đã sửa ở G5 (DOM value, bỏ `min/step` cứng).
  > - Không sửa report, không chạy lại test.
- **Human review:** _(để trống – sinh viên tự điền)_

---

## #17 – 2026-12-14 03:31 (giờ VN)
- **AI tool:** OpenCode (DeepSeek V4.1 Flash Free)
- **Bước / Feature:** Execute – X5 (bug report + GitHub Issues)
- **Prompt:**
  > Execute – X5: viết bug report từ các GENUINE_BUG đã xác nhận.
  > Đọc docs/execution/summary.md, các file triage, report HTML, evidence.
  > Tạo report/bug-report.md:
  > 1. Bảng tổng: Bug ID | Feature | Requirement | Severity đề xuất | GitHub Issue | Trạng thái.
  > 2. Mỗi bug:
  >    - Title [BUG][Module] ...
  >    - Requirement + test case ID.
  >    - Environment: OS, browser, SUT commit, report path, timestamp.
  >    - Preconditions + steps to reproduce.
  >    - Expected (trích SRS) / Actual.
  >    - Screenshot path trong evidence/bugs/<bug-id>/.
  >    - Severity/priority đề xuất + lý do.
  >    - GitHub issue body Markdown, sẵn sàng copy.
  > Chỉ dùng bug có fail assertion + screenshot + tái hiện. Không bịa, không gộp bug khác nguyên nhân nếu chưa chắc.
  > Không tạo Issue trên GitHub.
  > Xong khi: mọi bug có body + screenshot; bảng khớp summary; không có bug "trên giấy".
- **AI output:**
  > - Tạo `report/bug-report.md` + 16 file `report/issues/BUG-01..16.md`: 16 bug từ 21 case fail, mỗi bug một nguyên nhân gốc.
  > - Theo feature: A-FR02 4, B-FR07 10, C-FR14 2; severity: critical 2, major 9, minor 5.
  > - Copy screenshot thật từ official run vào `evidence/bugs/BUG-xx/` (gồm 1 frame trace giỏ số lượng 0).
  > - Tạo label `type/severity/priority/module/status` và 16 GitHub Issue (#1–#16) theo yêu cầu trực tiếp của sinh viên; mỗi issue có screenshot + SRS + steps + report link; để OPEN.
  > - Cập nhật lại bảng bug report với link issue.
- **Human review:** _(để trống – sinh viên tự điền)_

---

<!-- Entry mới thêm bên dưới -->
