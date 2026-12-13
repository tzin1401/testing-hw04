# HW04 – Automation Testing (23120190)

Automation test cho 3 feature của eShop: **A-FR02** login/lockout, **B-FR07** giỏ hàng, **C-FR14** quản lý danh mục.
Playwright + TypeScript, data-driven, chạy 3 browser Chromium/Firefox/WebKit.

## Cấu trúc

```text
tests/          3 spec (14 test/feature)
data/           3 file JSON case (input + expected)
pages/          3 page object
fixtures/       runInfo.ts – annotation "Run by" + "Run at" ISO
helpers/        data.ts (load/unique), api.ts (login/register)
docs/           recon, test-design, review, execution
report/         AI_LOG.md, MAIN_REPORT.md, bug-report.md
scripts/        reset_sut.sh, run_official.sh
reports/        HTML report chính thức (sinh bởi run_official.sh)
```

## Chạy

```bash
npx playwright test --list              # 126 test (42 case x 3 browser)
./scripts/reset_sut.sh                  # seed lại DB + chạy 3 server
./scripts/run_official.sh               # 9 lượt, sinh reports/<feature>/<browser>/
```

- SUT: backend `:3000`, web `:5173`, admin `:5174`.
- Seed: `admin@eshop.com / Admin123!`, `test@eshop.com / Test1234!`.
- Không sửa code `eshop-sut/`, không sửa report sau khi chạy.

## Report

| Feature | Chromium | Firefox | WebKit |
|---|---|---|---|
| A-FR02 | reports/A-FR02/chromium/index.html | reports/A-FR02/firefox/index.html | reports/A-FR02/webkit/index.html |
| B-FR07 | reports/B-FR07/chromium/index.html | reports/B-FR07/firefox/index.html | reports/B-FR07/webkit/index.html |
| C-FR14 | reports/C-FR14/chromium/index.html | reports/C-FR14/firefox/index.html | reports/C-FR14/webkit/index.html |

Mỗi report có metadata **Run by: 23120190** và annotation `Run at` (ISO).
