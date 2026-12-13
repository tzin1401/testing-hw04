import { APIRequestContext } from '@playwright/test';
import { test, expect } from '../fixtures/runInfo';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  API_URL,
  USER_EMAIL,
  USER_PASSWORD,
  loginToken,
} from '../helpers/api';
import { loadCases, uniqueToken, withUnique } from '../helpers/data';
import { AdminCategoryPage } from '../pages/AdminCategoryPage';

const cases = loadCases('C-FR14.cases.json');

type Category = { id: number; name: string };

let baselineIds = new Set<number>();

async function listCategories(request: APIRequestContext): Promise<Category[]> {
  const token = await loginToken(request, ADMIN_EMAIL, ADMIN_PASSWORD);
  const response = await request.get(`${API_URL}/api/categories`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok()) {
    throw new Error(`List categories failed (${response.status()})`);
  }
  return (await response.json()) as Category[];
}

async function deleteCategory(
  request: APIRequestContext,
  id: number,
): Promise<void> {
  const token = await loginToken(request, ADMIN_EMAIL, ADMIN_PASSWORD);
  await request.delete(`${API_URL}/api/categories/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

/** Chỉ dọn dữ liệu do test sinh ra, tuyệt đối không xóa 3 danh mục seed. */
function isTestCategory(name: string): boolean {
  const trimmed = name.trim();
  return trimmed === '' || trimmed.startsWith('QA14_') || trimmed.startsWith('<b>QA14');
}

test.beforeEach(async ({ request }) => {
  const existing = await listCategories(request);
  for (const category of existing) {
    if (isTestCategory(category.name)) {
      await deleteCategory(request, category.id);
    }
  }
  baselineIds = new Set((await listCategories(request)).map((item) => item.id));
});

test.afterEach(async ({ request }) => {
  const remaining = await listCategories(request);
  for (const category of remaining) {
    if (!baselineIds.has(category.id)) {
      await deleteCategory(request, category.id);
    }
  }
});

for (const testCase of cases) {
  test(`${testCase.id} ${testCase.title}`, async ({ page, request }) => {
    const runId = uniqueToken(testCase.id);
    const data = withUnique(testCase.data, runId) as Record<string, any>;
    const expected = withUnique(testCase.expected, runId) as Record<string, any>;
    const admin = new AdminCategoryPage(page);
    const rows = page.locator('tbody tr');

    switch (testCase.id) {
      case 'C01': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await expect(admin.heading()).toBeVisible();
        await expect(rows).toHaveCount(Number(expected.rowCount));
        break;
      }

      case 'C02': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await expect(rows).toHaveCount(Number(expected.count));
        for (const name of expected.seedNames as string[]) {
          await expect(rows.filter({ hasText: name })).toHaveCount(1);
        }
        break;
      }

      case 'C03': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        const before = await rows.count();
        await admin.add(String(data.categoryName));
        await expect(rows).toHaveCount(before + Number(expected.countDelta));
        await expect(rows.filter({ hasText: String(expected.visibleText) })).toHaveCount(1);
        await expect.soft(admin.newCategoryInput()).toHaveValue(String(expected.inputValue));
        break;
      }

      case 'C04': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await admin.add(String(data.categoryName));
        await expect(rows.filter({ hasText: String(expected.visibleText) })).toHaveCount(1);
        await page.reload();
        // Reload giữ token nhưng reset tab về dashboard, phải mở lại tab Danh mục.
        await admin.openCategories();
        await expect(rows.filter({ hasText: String(expected.visibleText) })).toHaveCount(1);
        break;
      }

      case 'C05':
      case 'C06': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        const before = await rows.count();
        await admin.add(String(data.categoryName));
        // SRS: tên rỗng/toàn khoảng trắng không được tạo danh mục.
        await expect.soft(rows).toHaveCount(before + Number(expected.countDelta), {
          timeout: 10_000,
        });
        const emptyRows = await rows.evaluateAll((items) =>
          items.filter(
            (row) => ((row as HTMLTableRowElement).cells[1]?.textContent ?? '').trim() === '',
          ).length,
        );
        expect.soft(emptyRows).toBe(0);
        await expect
          .soft(page.getByText(/không được để trống|bắt buộc|vui lòng nhập/i))
          .toBeVisible({ timeout: 3000 });
        break;
      }

      case 'C07': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await admin.add(String(data.categoryName));
        await expect(rows.filter({ hasText: String(data.categoryName) })).toHaveCount(1);
        await admin.add(String(data.categoryName));
        // SRS không cấm trùng tên: ghi nhận hành vi, không coi là oracle chặt.
        await expect
          .poll(async () => rows.filter({ hasText: String(data.categoryName) }).count())
          .toBeGreaterThanOrEqual(Number(expected.minCount));
        const actual = await rows.filter({ hasText: String(data.categoryName) }).count();
        test.info().annotations.push({
          type: 'observation',
          description: `C07 duplicate name rows = ${actual}`,
        });
        await expect(admin.heading()).toBeVisible();
        break;
      }

      case 'C08': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        const before = await rows.count();
        await admin.add(String(data.categoryName));
        await expect(rows.filter({ hasText: String(data.categoryName) })).toHaveCount(1);
        await admin.delete(String(data.categoryName));
        await expect(rows).toHaveCount(before);
        await expect(rows.filter({ hasText: String(data.categoryName) })).toHaveCount(0);
        break;
      }

      case 'C09': {
        const nameA = String(data.categoryName);
        const nameB = String(data.categoryNameB);
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await admin.add(nameA);
        await expect(rows.filter({ hasText: nameA })).toHaveCount(1);
        await admin.add(nameB);
        await expect(rows.filter({ hasText: nameB })).toHaveCount(1);
        await admin.delete(nameA);
        await expect(rows.filter({ hasText: nameA })).toHaveCount(0);
        await expect(rows.filter({ hasText: nameB })).toHaveCount(1);
        await expect(rows.filter({ hasText: 'Điện thoại' })).toHaveCount(1);
        break;
      }

      case 'C10': {
        await admin.goto();
        const dialogPromise = page
          .waitForEvent('dialog', { timeout: 5000 })
          .catch(() => null);
        await page.getByPlaceholder('Email').fill(USER_EMAIL);
        await page.getByPlaceholder('Password').fill(USER_PASSWORD);
        await page.getByRole('button', { name: 'Login' }).click();
        const dialog = await dialogPromise;
        if (dialog) {
          test.info().annotations.push({
            type: 'observation',
            description: `C10 dialog: ${dialog.message()}`,
          });
          await dialog.accept();
        }
        // SRS chỉ yêu cầu admin-only; chấp nhận dialog, lỗi inline hoặc redirect.
        await expect(admin.heading()).toHaveCount(Number(expected.headingCount));
        await expect(rows).toHaveCount(0);
        await expect.soft(page.getByText('EShop Admin')).toHaveCount(0);
        break;
      }

      case 'C11': {
        const userToken = await loginToken(request, USER_EMAIL, USER_PASSWORD);
        await page.addInitScript((token) => {
          try {
            window.localStorage.setItem('adminToken', token);
          } catch {
            // about:blank không có localStorage
          }
        }, userToken);
        const usersResponsePromise = page
          .waitForResponse((response) => response.url().includes('/api/admin/users'), {
            timeout: 10_000,
          })
          .catch(() => null);
        const ordersResponsePromise = page
          .waitForResponse((response) => response.url().includes('/api/admin/orders'), {
            timeout: 10_000,
          })
          .catch(() => null);
        await admin.goto();
        const [usersResponse, ordersResponse] = await Promise.all([
          usersResponsePromise,
          ordersResponsePromise,
        ]);
        for (const response of [usersResponse, ordersResponse]) {
          if (response) {
            expect.soft(response.status()).toBeGreaterThanOrEqual(400);
          }
        }
        // SRS/FR-12: token user không được mở Admin UI.
        await expect.soft(admin.loginButton()).toBeVisible();
        await expect.soft(admin.sidebarItem('Danh mục')).toHaveCount(0);
        await expect.soft(admin.heading()).toHaveCount(Number(expected.headingCount));
        // Nếu SUT vẫn render admin, thu thập thêm bằng chứng dữ liệu bị lộ.
        if (await admin.sidebarItem('Người dùng').isVisible().catch(() => false)) {
          await admin.sidebarItem('Người dùng').click();
          await expect.soft(rows).toHaveCount(0);
          await expect.soft(page.getByText('admin@eshop.com')).toHaveCount(0);
        }
        if (await admin.sidebarItem('Danh mục').isVisible().catch(() => false)) {
          await admin.sidebarItem('Danh mục').click();
          await expect.soft(rows).toHaveCount(0);
        }
        break;
      }

      case 'C12': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        const payload = String(data.categoryName);
        await admin.add(payload);
        const cell = page.locator('td').filter({ hasText: payload }).first();
        await expect(cell).toHaveText(payload);
        await expect.soft(page.locator('td b, td img')).toHaveCount(0);
        const xss = await page.evaluate(() => (window as any).__xss);
        expect.soft(xss).toBeUndefined();
        break;
      }

      case 'C13': {
        const prefix = String(data.categoryNamePrefix);
        const length = Number(data.categoryNameLength);
        const name = prefix + 'X'.repeat(Math.max(0, length - prefix.length));
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        await admin.add(name);
        const matching = rows.filter({ hasText: prefix });
        const count = await matching.count();
        // SRS không giới hạn độ dài: observation, không dùng làm oracle fail.
        test.info().annotations.push({
          type: 'observation',
          description: `C13 name length sent = ${name.length}, rows visible = ${count}`,
        });
        await expect(admin.heading()).toBeVisible();
        break;
      }

      case 'C14': {
        await admin.goto();
        await admin.login(ADMIN_EMAIL, ADMIN_PASSWORD);
        await admin.openCategories();
        const before = await rows.count();
        await admin.add(String(data.categoryName));
        await expect.poll(async () => rows.count()).toBe(before + Number(expected.countDeltaAdd));
        await admin.delete(String(data.categoryName));
        await expect.poll(async () => rows.count()).toBe(before);
        for (const seed of ['Điện thoại', 'Laptop', 'Phụ kiện']) {
          await expect(rows.filter({ hasText: seed })).toHaveCount(1);
        }
        break;
      }

      default:
        throw new Error(`Unhandled case ${testCase.id}`);
    }
  });
}
