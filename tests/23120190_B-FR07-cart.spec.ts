import { test, expect } from '../fixtures/runInfo';
import { loadCases, uniqueToken, withUnique } from '../helpers/data';
import { CartPage } from '../pages/CartPage';

const cases = loadCases('B-FR07.cases.json');

/** Click nút Xóa, chờ dialog tối đa 3 giây; trả về dialog nếu có. */
async function removeWithDialog(
  page: import('@playwright/test').Page,
  trigger: import('@playwright/test').Locator,
  accept: boolean,
): Promise<import('@playwright/test').Dialog | null> {
  const dialogPromise = page
    .waitForEvent('dialog', { timeout: 3000 })
    .catch(() => null);
  await trigger.click();
  const dialog = await dialogPromise;
  if (dialog) {
    await (accept ? dialog.accept() : dialog.dismiss());
  }
  return dialog;
}

for (const testCase of cases) {
  test(`${testCase.id} ${testCase.title}`, async ({ page }) => {
    const runId = uniqueToken(testCase.id);
    const data = withUnique(testCase.data, runId) as Record<string, any>;
    const expected = withUnique(testCase.expected, runId) as Record<string, any>;
    const cart = new CartPage(page);

    switch (testCase.id) {
      case 'B01': {
        await page.goto('/cart');
        await expect(page).toHaveURL(/\/cart$/);
        await expect(page.getByText(expected.visibleText)).toBeVisible();
        // SRS yêu cầu empty state có hình minh họa (img/svg).
        await expect.soft(page.locator('main img, main svg')).not.toHaveCount(0);
        await expect(
          page.getByRole('link', { name: String(expected.linkText) }),
        ).toBeVisible();
        break;
      }

      case 'B02': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        // Click đúng 1 lần: SUT hiện nuốt click đầu, đây là bug cần lộ ra.
        await cart.clickAddOnce();
        // SRS cho phép toast hoặc badge hoặc nút đổi text; chấp nhận cả 3.
        const toast = page.getByText(/Đã thêm|đã được thêm vào giỏ/i);
        const badge = page.locator('header').getByText('1', { exact: true });
        const feedback = cart.addedButton().or(toast).or(badge).first();
        await expect.soft(feedback).toBeVisible({ timeout: 2000 });
        await cart.openCart();
        await expect.soft(cart.rows()).toHaveCount(Number(expected.rowCount));
        break;
      }

      case 'B03': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.addUntilFeedback();
        await cart.openCart();
        // SRS: cùng sản phẩm phải merge thành 1 dòng, số lượng 2.
        await expect.soft(cart.rows()).toHaveCount(Number(expected.rowCount));
        const mergedRow = cart.row(String(data.productName)).first();
        await expect
          .soft(mergedRow.locator('td').nth(2))
          .toHaveText(String(expected.quantity));
        await expect
          .soft(mergedRow)
          .toContainText(String(expected.lineTotal));
        break;
      }

      case 'B04': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const row = cart.row(String(data.productName));
        await expect(row).toHaveCount(1);
        // SRS yêu cầu nút +/- trong bảng giỏ.
        const plus = row.getByRole('button', { name: '+', exact: true });
        await expect(plus).toBeVisible({ timeout: 3000 });
        await plus.click();
        await expect(row.locator('td').nth(2)).toHaveText(
          String(expected.quantity),
        );
        break;
      }

      case 'B05': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const row = cart.row(String(data.productName));
        await expect(row).toHaveCount(1);
        const minus = row.getByRole('button', { name: '-', exact: true });
        await expect(minus).toBeVisible({ timeout: 3000 });
        await minus.click();
        await expect(row.locator('td').nth(2)).toHaveText(
          String(expected.quantity),
        );
        await expect(row).toContainText(String(expected.lineTotal));
        break;
      }

      case 'B06': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const row = cart.row(String(data.productName));
        await expect(row).toHaveCount(1);
        const minus = row.getByRole('button', { name: '-', exact: true });
        await expect(minus).toBeVisible({ timeout: 3000 });
        // SRS cho phép disable hoặc click không đổi; click thật để kiểm cả 2.
        if (!(await minus.isDisabled())) {
          await minus.click();
        }
        await expect(row.locator('td').nth(2)).toHaveText(
          String(expected.quantity),
        );
        const quantityAtMin = Number(
          await row.locator('td').nth(2).innerText(),
        );
        expect(quantityAtMin).toBeGreaterThanOrEqual(1);
        break;
      }

      case 'B07': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const row = cart.row(String(data.productName));
        await expect(row).toHaveCount(1);
        await expect(row).toContainText(String(expected.lineTotal));
        await expect(row).toContainText(String(expected.unitPriceText));
        break;
      }

      case 'B08': {
        const items = data.items as Array<{ productId: number; quantity: number }>;
        for (let index = 0; index < items.length; index += 1) {
          const item = items[index];
          if (index === 0) {
            await cart.gotoProduct(item.productId);
          } else {
            await cart.goHome();
            await cart.goToProductFromHome(item.productId);
          }
          await cart.setQuantity(item.quantity);
          await cart.addUntilFeedback();
        }
        await cart.openCart();
        // SRS yêu cầu nhãn "Tổng cộng", không chấp nhận "Tổng tạm tính".
        await expect.soft(page.getByText('Tổng cộng')).toBeVisible({
          timeout: 3000,
        });
        await expect.soft(page.getByText('Tổng tạm tính')).toHaveCount(0);
        await expect(page.getByText(String(expected.total))).toBeVisible();
        break;
      }

      case 'B09': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        await expect(cart.rows()).toHaveCount(1);

        const dialog = await removeWithDialog(
          page,
          cart.row(String(data.productName)).getByRole('button', { name: 'Xóa' }),
          false,
        );
        // Dialog phải xuất hiện; khi hủy, dòng phải còn.
        expect.soft(dialog).not.toBeNull();
        await expect.soft(cart.rows()).toHaveCount(1, { timeout: 3000 });
        break;
      }

      case 'B10': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        await expect(cart.rows()).toHaveCount(1);

        const dialog = await removeWithDialog(
          page,
          cart.row(String(data.productName)).getByRole('button', { name: 'Xóa' }),
          true,
        );
        expect.soft(dialog).not.toBeNull();
        await expect(cart.rows()).toHaveCount(Number(expected.count));
        await expect(page.getByText(String(expected.emptyText))).toBeVisible();
        break;
      }

      case 'B11': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const continueLink = page.getByRole('link', {
          name: String(expected.linkText),
        });
        await expect(continueLink).toBeVisible({ timeout: 3000 });
        await continueLink.click();
        await expect(page).toHaveURL(/\/$/);
        break;
      }

      case 'B12': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await expect.soft(cart.cartLink().getByText(String(expected.badgeText), { exact: true }))
          .toHaveCount(1);
        break;
      }

      case 'B13': {
        await cart.gotoProduct(Number(data.productId));
        // SRS chỉ yêu cầu chặn số <1/không nguyên; min/step chỉ là một cách.
        const invalidValues = data.invalidQuantities as number[];
        const quantities: number[] = [];
        for (const invalid of invalidValues) {
          await cart.setQuantity(invalid);
          const inputRejected = await cart
            .quantityInput()
            .evaluate((element: HTMLInputElement) => !element.validity.valid);
          if (inputRejected) {
            // Browser/HTML5 đã chặn: chấp nhận.
            continue;
          }
          try {
            await cart.addUntilFeedback();
          } catch {
            // JS chặn ở bước thêm: cũng chấp nhận.
            continue;
          }
          await cart.openCart();
          await expect(cart.row(String(data.productName)).first()).toBeVisible();
          const texts = await cart
            .rows()
            .filter({ hasText: String(data.productName) })
            .locator('td:nth-child(3)')
            .allInnerTexts();
          quantities.push(...texts.map((value) => Number(value)));
          await cart.goHome();
          await cart.goToProductFromHome(Number(data.productId));
        }
        expect
          .soft(quantities.every((value) => Number.isInteger(value) && value >= 1))
          .toBe(true);
        break;
      }

      case 'B14': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        const headers = await cart.headers().allInnerTexts();
        expect.soft(headers).toEqual(expected.headers);
        await expect(cart.headers()).toHaveCount(Number(expected.count));
        break;
      }

      default:
        throw new Error(`Unhandled case ${testCase.id}`);
    }
  });
}
