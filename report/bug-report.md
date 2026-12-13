# Bug report – HW04 (23120190)

16 bug, mỗi bug là một nguyên nhân gốc và một GitHub Issue. Mọi Actual result đọc từ 9 `results.json` của lần chạy official (2026-12-14) và screenshot trong `evidence/failures/`. Severity/Priority là **đề xuất của AI**, sinh viên review.

| Bug | Tiêu đề | Feature | Severity | Priority | Test case | GitHub Issue |
|---|---|---|---|---|---|---|
| [BUG-01](issues/BUG-01.md) | Bộ đếm đăng nhập sai tăng 2 mỗi lần, khóa tài khoản sau 2 lần | A-FR02 | major | P1 | A03, A13 | [#1](https://github.com/tzin1401/testing-hw04/issues/1) |
| [BUG-02](issues/BUG-02.md) | Tài khoản bị khóa 180 giây thay vì 30 giây | A-FR02 | major | P1 | A06 | [#2](https://github.com/tzin1401/testing-hw04/issues/2) |
| [BUG-03](issues/BUG-03.md) | Ô email dùng type=text, không chặn email sai định dạng | A-FR02 | major | P1 | A07 | [#3](https://github.com/tzin1401/testing-hw04/issues/3) |
| [BUG-04](issues/BUG-04.md) | Ô mật khẩu dùng type=text, hiển thị mật khẩu dạng plaintext | A-FR02 | critical | P1 | A12 | [#4](https://github.com/tzin1401/testing-hw04/issues/4) |
| [BUG-05](issues/BUG-05.md) | Click đầu tiên bị nuốt, không thêm sản phẩm và không có phản hồi | B-FR07 | major | P1 | B02 | [#5](https://github.com/tzin1401/testing-hw04/issues/5) |
| [BUG-06](issues/BUG-06.md) | Thêm cùng sản phẩm tạo 2 dòng thay vì tăng số lượng | B-FR07 | major | P1 | B03 | [#6](https://github.com/tzin1401/testing-hw04/issues/6) |
| [BUG-07](issues/BUG-07.md) | Dòng giỏ hàng không có nút +/- để chỉnh số lượng | B-FR07 | major | P1 | B04, B05, B06 | [#7](https://github.com/tzin1401/testing-hw04/issues/7) |
| [BUG-08](issues/BUG-08.md) | Xóa sản phẩm không có dialog xác nhận, xóa ngay | B-FR07 | major | P1 | B09, B10 | [#8](https://github.com/tzin1401/testing-hw04/issues/8) |
| [BUG-09](issues/BUG-09.md) | Link Giỏ hàng không có badge số lượng | B-FR07 | minor | P2 | B12 | [#9](https://github.com/tzin1401/testing-hw04/issues/9) |
| [BUG-10](issues/BUG-10.md) | Empty state giỏ hàng thiếu hình minh họa | B-FR07 | minor | P2 | B01 | [#10](https://github.com/tzin1401/testing-hw04/issues/10) |
| [BUG-11](issues/BUG-11.md) | Tiêu đề cột là Giá thay vì Đơn giá | B-FR07 | minor | P3 | B14 | [#11](https://github.com/tzin1401/testing-hw04/issues/11) |
| [BUG-12](issues/BUG-12.md) | Nhãn tổng tiền là Tổng tạm tính thay vì Tổng cộng | B-FR07 | minor | P2 | B08 | [#12](https://github.com/tzin1401/testing-hw04/issues/12) |
| [BUG-13](issues/BUG-13.md) | Giỏ có hàng không có nút Tiếp tục mua sắm | B-FR07 | minor | P2 | B11 | [#13](https://github.com/tzin1401/testing-hw04/issues/13) |
| [BUG-14](issues/BUG-14.md) | Nhận số lượng 0 và tạo dòng 0 ₫ trong giỏ | B-FR07 | major | P1 | B13 | [#14](https://github.com/tzin1401/testing-hw04/issues/14) |
| [BUG-15](issues/BUG-15.md) | Tạo được danh mục tên rỗng hoặc toàn khoảng trắng | C-FR14 | major | P1 | C05, C06 | [#15](https://github.com/tzin1401/testing-hw04/issues/15) |
| [BUG-16](issues/BUG-16.md) | Token user thường đọc được dữ liệu admin | C-FR14 | critical | P0 | C11 | [#16](https://github.com/tzin1401/testing-hw04/issues/16) |

## Thống kê

- Theo feature: A-FR02: 4, B-FR07: 10, C-FR14: 2.
- Theo severity: critical: 2, major: 9, minor: 5.
- Mọi bug đều có fail assertion thật, screenshot, và tái hiện được bằng lệnh trong từng file.

## Không đưa thành bug

- A04/A05 (khóa đúng sau 3 lần sai) pass, không phải bug.
- B07 (thành tiền từng dòng) pass; các sai lệch về nhãn/thiếu control đã tách bug riêng.
- C07 (trùng tên) và C13 (tên dài) là observation, SRS không cấm → không tạo bug.
