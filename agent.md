# Agent rules – HW04 Automation Testing

Nguồn: `2026.HW04.Automation Testing_En.pdf`.

## 1. Ghi AI log (chỉ khi được yêu cầu)

- **Chỉ ghi log khi prompt có cụm "ghi vào log"** (không phân biệt hoa thường). Prompt không có cụm này thì không ghi.
- Các prompt chính thức trong bộ `PROMPTS_*.md` đều bắt đầu bằng `Ghi vào log.` Khi chép prompt vào log, bỏ cụm này.
- **Nối thêm** vào `report/AI_LOG.md`. Không sửa, không xóa entry cũ.
- Định dạng mỗi entry (Mục 9 của đề):

```markdown
## #<số thứ tự> – <YYYY-MM-DD HH:MM> (giờ VN)
- **AI tool:** <tên công cụ> (<model id>)
- **Bước / Feature:** <P0 | A-FR02 G3 | Execute X2 | Report R0 | ...>
- **Prompt:**
  > <nguyên văn prompt, bỏ cụm "ghi vào log">
- **AI output:**
  > <tóm tắt: AI đã làm gì, file nào tạo/sửa, kết luận chính>
- **Human review:** _(để trống – sinh viên tự điền)_
```

- Lấy giờ bằng `date "+%Y-%m-%d %H:%M"`. Không tự đoán giờ.
- Không bao giờ tự điền "Human review".
- Nếu có tương tác AI thật nhưng prompt không có trigger, sinh viên phải tự thêm entry để AI Audit đủ. Trigger chỉ là cách giảm việc, không phải cách bỏ sót log.

## 2. Quy tắc làm bài

### AI-first, từng bước
- Mỗi feature đi đúng pipeline: **Recon → Design → Data → Generate → Review → Fix → Execute → Bug → Report**.
- Mỗi lần trả lời chỉ làm một bước nhỏ rồi dừng cho người dùng review. Không gộp một prompt kiểu "viết hết test cho 3 feature".
- Sinh test case từ SRS trước, rồi mới sinh script. Không để AI vừa đọc code SUT vừa viết expected.

### Nguồn expected
- Nguồn expected **duy nhất**: `eshop-sut/README.md` (FR-xx, SEC-xx) và các file `docs/test-design/*.md` đã được người dùng review.
- Được đọc `frontend-web/src`, `frontend-admin/src` hoặc DOM để lấy **selector/cấu trúc trang**. **Cấm** lấy expected từ code, DB hay hành vi thực tế rồi sửa expected cho khớp.
- Nếu SRS mơ hồ: ghi `GIẢ ĐỊNH: <lý do>` trong test design. Không tự đặt expected rồi coi là bug.

### Anti-AI-Cheat (Mục 11)
- **Không** tạo, sửa, làm đẹp file trong `reports/`. HTML report chính thức chỉ sinh từ lần chạy thật của sinh viên.
- Agent được chạy Playwright với `--reporter=line` để gỡ lỗi script, nhưng **không** được dùng `--reporter=html`, không ghi file report, không chụp ảnh thay sinh viên.
- **Không** bịa screenshot, kết quả pass/fail, timestamp, issue hay response. Mọi số liệu trong report phải đọc từ file thật do sinh viên chạy.
- Không sửa code SUT, không xóa dữ liệu seed, không reset DB bằng tay trong lúc chạy test.
- Video phải do sinh viên tự quay, giọng thật; không dùng AI voice.

### Chất lượng test
- Data-driven: input/expected nằm trong `data/*.json` (hoặc `.csv`), không hardcode mảng/object test data trong spec.
- Mỗi feature tối thiểu **12 test case automated**; 3 feature tối thiểu **36 test case automated**. Case không automate được phải ghi rõ và bù case khác.
- Ít nhất **3 assertion pattern** khác nhau trong suite, ví dụ:
  1. `expect(page).toHaveURL(...)`
  2. `expect(locator).toHaveText(...)` / `toBeVisible()`
  3. `expect(locator).toHaveCount(...)` / `toHaveValue(...)`
  4. `expect.soft(...)` hoặc `expect.poll(...)`
- Chạy đủ **3 browser** (Chromium, Firefox, WebKit), mỗi feature 3 browser = **9 lượt chạy**, mỗi lượt có HTML report.
- Mỗi HTML report phải hiển thị **"Run by: 23120190"** và timestamp ISO. Dùng cả config `metadata` và annotation trong fixture để chắc chắn report hiển thị.
- Không dùng `waitForTimeout` trừ trường hợp bắt buộc (ví dụ chờ hết khóa 30 giây). Ưu tiên web-first assertion.
- Mỗi test độc lập: context mới, dữ liệu riêng, không dùng chung token/giỏ hàng; test tạo category phải tự xóa category của mình.

### Commit
- Repo public: `https://github.com/tzin1401/testing-hw04` (remote origin).
- **Không push, không tạo Issue, không commit** — Manager/sinh viên tự làm.
- Tối thiểu **8 commit có thay đổi file `.spec.ts`**. Commit chỉ sửa README/report không tính.
- Commit message không ghi tên AI: không `Co-Authored-By`, không "Generated with ...", không nhắc Claude/GPT/agent.
- Mỗi bước của mỗi feature là một commit riêng khi bước đó tạo/sửa spec.

### Quy ước tên file

| Loại | Tên |
|---|---|
| Spec | `tests/23120190_A-FR02-login.spec.ts` |
| Spec | `tests/23120190_B-FR07-cart.spec.ts` |
| Spec | `tests/23120190_C-FR14-category.spec.ts` |
| Page object | `pages/LoginPage.ts`, `CartPage.ts`, `AdminCategoryPage.ts` |
| Data | `data/A-FR02.cases.json`, `B-FR07.cases.json`, `C-FR14.cases.json` |
| HTML report | `reports/<feature>/<browser>/index.html` |
| Bug evidence | `evidence/bugs/<bug-id>/*.png` |
| Test design | `docs/test-design/<feature>.md` |
| Review | `docs/review/<feature>.md` |
| Execution | `docs/execution/<feature>-debug.md`, `<feature>-triage.md` |
| Report | `report/MAIN_REPORT.md`, `report/AI_LOG.md`, `report/AI_CRITIQUE.md`, `report/bug-report.md`, `report/git-commit-log.txt` |
| Skill | `skills/playwright-data-driven/SKILL.md` |
| File nộp | `23120190_HW04_AI_Automation_<điểm 3 chữ số>.zip` |

## 3. Quy ước môi trường

- SUT: `eshop-sut/` (backend `http://localhost:3000`, web `http://localhost:5173`, admin `http://localhost:5174`).
- Tài khoản seed: `admin@eshop.com / Admin123!` (admin), `test@eshop.com / Test1234!` (user).
- Reset SUT: `scripts/reset_sut.sh` (seed lại DB, khởi động lại server).
- Playwright + TypeScript; cài browser bằng `npx playwright install --with-deps chromium firefox webkit`.
- Mỗi lần chạy chính thức: reset SUT trước, dùng profile sạch, không tái sử dụng token giữa các test.
