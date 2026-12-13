# HW04 – Report: Prompt báo cáo, AI audit, skill và đóng gói

> **Người gửi:** sinh viên 23120190
> **Người nhận:** Manager + worker
> **Phạm vi:** P7–P9 trong `PLAN_HW04.md`.

---

## PHẦN A – Chỉ dẫn cho Manager

1. Mỗi bước là một lần giao việc; ghép Phần B vào đầu mọi prompt.
2. Thứ tự: R0 → R1 → R2 → R3 → R4 → 🧑 quay video → R6 → R7.
3. **Không bịa số liệu.** Mọi con số lấy từ `docs/execution/summary.md`, `reports/**/results.json`, `report/bug-report.md`.
4. **Không tự điền Human review** trong AI audit.
5. **Không tạo PDF giả.** PDF phải compile từ Markdown thật.
6. **Không tạo video, không tạo GitHub Issue, không push.**
7. Dừng ở các bước 🧑 để sinh viên review/quay.
8. Commit message không ghi tên AI.

| Bước | Agent | Việc | Output |
|---|---|---|---|
| R0 | task | Main report | `report/MAIN_REPORT.md` |
| R1 | task | AI critique 200–300 từ | `report/AI_CRITIQUE.md` |
| R2 | task | AI audit report | `report/AI_AUDIT_REPORT.md` |
| R3 | task | README + self-assessment | `README.md` |
| R4 | task | Agent Skill + skill run | `skill/`, `skill_runs/` |
| 🧑 | NGƯỜI DÙNG | Quay 2 video | YouTube links |
| R6 | task | PDF + commit log + zip | PDF, `git-commit-log.txt`, zip |
| R7 | reviewer | Final checklist | `docs/review/final-submission-checklist.md` |

---

## PHẦN B – Bối cảnh chung (ghép vào đầu MỌI prompt)

```text
BỐI CẢNH CHUNG – HW04 Automation Testing, bước Report (đọc kỹ trước khi làm)
- Thư mục làm việc: /home/zinn/zinn/testing/hw04. Đề: "2026.HW04.Automation Testing_En.pdf". Quy tắc: agent.md. Kế hoạch: PLAN_HW04.md.
- Sinh viên: 23120190. Repo: https://github.com/tzin1401/testing-hw04.
- KHÔNG push, KHÔNG tạo issue, KHÔNG commit (Manager tự commit). KHÔNG bịa số liệu/kết quả/screenshot.
- Nguồn số liệu DUY NHẤT: docs/execution/summary.md, reports/**/results.json, report/bug-report.md, report/AI_LOG.md.
- HTML report chính thức do sinh viên chạy; agent không tạo/sửa reports/.
- Quy tắc AI log: prompt có cụm "ghi vào log" thì sau khi xong PHẢI append một entry vào report/AI_LOG.md theo agent.md mục 1. Giờ lấy bằng `date "+%Y-%m-%d %H:%M"`. Prompt ghi NGUYÊN VĂN (bỏ cụm "ghi vào log"). Human review để trống.
- Không tự điền Human review; không tự nhận "đã review" thay sinh viên.
- Cuối mỗi lần: báo file đã tạo/sửa, số liệu lấy từ đâu, bằng chứng "Xong khi".
```

---

## PHẦN C – Prompt từng bước

### R0 – task – Main report

```text
Ghi vào log. Report – R0: viết report/MAIN_REPORT.md từ dữ liệu thật.
Đọc: đề PDF, PLAN_HW04.md, docs/recon.md, 3 test design, 3 review, docs/execution/summary.md, các triage, report/bug-report.md, report/AI_LOG.md.
Cấu trúc:
1. Thông tin sinh viên, SUT commit, môi trường, repo, video links (điền sau).
2. Feature selection: 3 feature, pool, lý do, đối chiếu HW02.
3. Test design: số TC automated/feature, kỹ thuật, coverage, data-driven.
4. AI generation process: prompt theo bước, tool, output; không dán toàn bộ log.
5. Human review và AI gaps: AI sai/thiếu gì (selector, assertion, edge case, wait, expected), vì sao, đã sửa thế nào. Bắt buộc có bảng.
6. Execution: bảng 9 lượt (feature × browser), pass/fail, thời gian, report path.
7. Bug report: tóm tắt bug, link issue, screenshot.
8. Limitations: case không automate được, môi trường, flaky.
9. AI critique (link) + AI audit (link; nếu được thì gộp AI audit vào cuối MAIN_REPORT.pdf làm appendix, vẫn giữ file riêng).
10. Kết luận + self-assessment.
Mọi số liệu phải khớp summary/results.json; ghi rõ nguồn. Không bịa.
Xong khi: report có đủ 10 mục, số liệu khớp, link file tồn tại.
```

Commit: `docs(report): add main automation report`

---

### R1 – task – AI critique 200–300 từ

```text
Ghi vào log. Report – R1: viết report/AI_CRITIQUE.md, 200–300 từ.
Dựa trên docs/review/*.md, docs/execution/*, các fix thật.
Trả lời:
- AI sai/biased/thiếu ở đâu? (selector dễ vỡ, assertion yếu, thiếu edge case, wait flaky, expected theo SUT, bỏ qua browser)
- Vì sao AI không bắt được? (prompt quality, model limitation, đặc điểm feature)
- Bài học khi cộng tác với AI (review, kiểm chứng, không tin output thô).
Văn phong học thuật, tiếng Việt hoặc tiếng Anh, đúng 200–300 từ. Không bịa ví dụ; mỗi nhận định gắn với file/finding thật.
Đánh dấu rõ đây là draft để sinh viên sửa.
Xong khi: file có 200–300 từ, có ít nhất 2 ví dụ thật, không lặp lại main report.
```

Commit: `docs(report): add AI critique draft`

---

### R2 – task – AI Audit Report

```text
Ghi vào log. Report – R2: compile report/AI_AUDIT_REPORT.md từ report/AI_LOG.md.
Yêu cầu:
1. Mở đầu bằng declaration: "I use AI tools for the following tasks:" + danh sách tool.
2. Với mỗi entry trong AI_LOG: giữ đủ tool, date/time, prompt, output, Human review (nếu đã có).
3. Kiểm tra entry nào thiếu tool/date/prompt/output; liệt kê vào mục "Gaps cần sinh viên bổ sung". Không tự bịa.
4. Đảm bảo prompt ghi nguyên văn, đã bỏ cụm "ghi vào log".
5. Không tự điền Human review.
Xong khi: file đủ entry, gap list rõ, không có entry bịa.
```

Commit: `docs(report): compile AI audit report`

---

### R3 – task – README và self-assessment

```text
Ghi vào log. Report – R3: viết README.md.
Nội dung:
1. Thông tin sinh viên, SUT, repo, video links (điền sau).
2. Cách chạy: setup, reset SUT, run official, xem report.
3. Cấu trúc thư mục.
4. Bảng tự chấm theo đề: Task 1 Feature A 25, Feature B 25, Feature C 25, Task 2 video 15, Agent Skill 10; cột tự chấm + dẫn chứng.
5. Test summary: số feature, TC automated, executed, passed, failed, browser runs (9), bugs, video link.
6. Link report, AI audit, AI critique, bug report, git log.
Số liệu lấy từ docs/execution/summary.md; không bịa.
Xong khi: README có đủ bảng, link hoạt động, số liệu khớp.
```

Commit: `docs: add README and self-assessment`

---

### R4 – task – Agent Skill

```text
Ghi vào log. Report – R4: tạo Agent Skill `playwright-data-driven`.
Tạo:
- skill/playwright-data-driven/SKILL.md
- skill/playwright-data-driven/references/data-schema.md
- skill/playwright-data-driven/references/assertion-patterns.md
- skill/playwright-data-driven/references/review-checklist.md
- skill/playwright-data-driven/scripts/ (nếu cần helper tất định)
Nội dung skill:
- Input: feature name, URL, SRS section, output dir.
- Steps: đọc SRS → thiết kế ≥12 TC → tạo data JSON → sinh spec/page object → chạy 3 browser → report.
- Guardrails: không sửa expected, không tạo HTML report chính thức, không bịa kết quả, không đọc code để lấy expected.
- Output: test design, data, spec, debug log, danh sách fail.
Chạy thử skill trên A-FR02 (chỉ --reporter=line), ghi skill_runs/A-FR02/run_log.md: input, file tạo, số test, pass/fail, thời gian.
Không tạo reports/.
Xong khi: SKILL.md đủ bước, chạy lại được trên A-FR02, run_log có số liệu thật.
```

Commit: `feat(skill): add reusable playwright data-driven skill`

---

### 🧑 NGƯỜI DÙNG – Quay video

Manager dừng và gửi:

```text
Đã có skill + report draft. Bạn tự quay 2 video unlisted YouTube:
Video 1 – Task 2 (≥5 phút, tiếng Việt):
1. Giới thiệu MSSV, SUT, 3 feature.
2. Mở terminal chạy `whoami` và `hostname` (hoặc bật facecam).
3. Demo 1 feature end-to-end: chạy script, giải thích test data.
4. Chạy multi-browser (3 browser) và mở HTML report có "Run by: 23120190" + timestamp.
5. Kể 1 lỗi AI đã sửa (selector/assertion/wait) và cách phát hiện.
6. Mở GitHub Issues + bug report.
Video 2 – Agent Skill (3–5 phút):
1. Mở SKILL.md, giải thích input/steps/guardrails.
2. Chạy skill trên 1 feature hoàn chỉnh.
3. Mở output + report.
Lưu link vào README và report/MAIN_REPORT.md.
```

---

### R6 – task – PDF, commit log, đóng gói

```text
Ghi vào log. Report – R6: build PDF, commit log và zip.
1. Kiểm tra scripts/build_pdf.sh; compile:
   - report/MAIN_REPORT.md → .pdf (nếu được, nối AI_AUDIT_REPORT vào cuối làm appendix)
   - report/AI_AUDIT_REPORT.md → .pdf
   - report/AI_CRITIQUE.md → .pdf
   - report/bug-report.md → .pdf
2. git log --oneline --stat > report/git-commit-log.txt; lọc/đánh dấu các commit đụng .spec.ts; đếm phải ≥8. Nếu thiếu, báo Manager, không bịa.
3. Tạo zip 23120190_HW04_AI_Automation_<điểm>.zip gồm:
   report MD+PDF, README, git log, bug report, AI audit, AI critique, reports/ 9 HTML, data, tests, pages, skill, skill_runs, evidence.
   Loại: node_modules, eshop-sut, test-results, playwright-report tạm, .env.
4. Kiểm tra zip mở được, không thiếu file.
Xong khi: 4 PDF tồn tại; git log ≥8 commit spec; zip đúng tên, đủ file.
```

Commit: `docs(report): build PDFs and submission package`

---

### R7 – reviewer – Final checklist

```text
Ghi vào log. Report – R7: audit nộp bài.
Đọc đề PDF mục 14 và PLAN_HW04.md mục 8. Kiểm tra:
1. 3 feature đúng HW02; mỗi feature ≥12 TC automated; tổng ≥36.
2. Data JSON riêng; không hardcode test data.
3. ≥3 assertion pattern; có bảng chứng minh.
4. 9 HTML report; mỗi report có Run by + ISO timestamp.
5. Bug report + GitHub Issues + screenshot.
6. AI Audit đủ entry; AI Critique 200–300 từ; Human review đã điền.
7. Main report MD+PDF; README self-assessment + summary.
8. ≥8 commit đụng .spec.ts; git-commit-log.txt.
9. 2 video unlisted; có whoami/hostname hoặc facecam; tiếng Việt; ≥5 phút video 1.
10. Agent Skill + skill_runs; zip đúng tên.
Output docs/review/final-submission-checklist.md: bảng mục | PASS/FAIL | bằng chứng | việc cần làm.
Xong khi: mọi mục PASS hoặc có việc cần làm rõ; kết luận SẴN SÀNG NỘP.
```

Commit: `docs(review): final submission checklist`

---

## Lưu ý cuối

- Nếu thiếu bất kỳ tài liệu bắt buộc nào, đề ghi **0 điểm**. Checklist R7 phải PASS hết.
- Không nộp muộn; deadline trên Moodle.
- Không copy prompt/script giữa sinh viên; AI audit phải là của bạn.
- PDF phải là bản compile từ Markdown thật, không phải ảnh chụp.
