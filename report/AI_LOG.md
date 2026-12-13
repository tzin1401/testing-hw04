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

<!-- Entry mới thêm bên dưới -->
