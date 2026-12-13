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

<!-- Entry mới thêm bên dưới -->
