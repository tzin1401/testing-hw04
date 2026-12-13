import { test, expect } from '../fixtures/runInfo';
import { loadCases, uniqueToken, withUnique } from '../helpers/data';
import { CartPage } from '../pages/CartPage';

const cases = loadCases('B-FR07.cases.json');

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
        await expect
          .soft(cart.addedButton())
          .toBeVisible({ timeout: 2000 });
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
        await expect(cart.rows()).toHaveCount(Number(expected.rowCount));
        await expect(cart.row(String(data.productName))).toContainText(
          String(expected.lineTotal),
        );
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
        await expect.soft(minus).toBeDisabled();
        await minus.click({ trial: true }).catch(() => undefined);
        await expect(row.locator('td').nth(2)).toHaveText(
          String(expected.quantity),
        );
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

        let dialogSeen = false;
        page.once('dialog', async (dialog) => {
          dialogSeen = true;
          await dialog.dismiss();
        });
        await cart.row(String(data.productName)).getByRole('button', { name: 'Xóa' }).click();
        // Không có dialog: SUT xóa ngay. Ghi nhận cả hai khía cạnh.
        expect.soft(dialogSeen).toBe(true);
        await expect.soft(cart.rows()).toHaveCount(1, { timeout: 3000 });
        break;
      }

      case 'B10': {
        await cart.gotoProduct(Number(data.productId));
        await cart.setQuantity(Number(data.quantity));
        await cart.addUntilFeedback();
        await cart.openCart();
        await expect(cart.rows()).toHaveCount(1);

        let dialogSeen = false;
        page.once('dialog', async (dialog) => {
          dialogSeen = true;
          await dialog.accept();
        });
        await cart.row(String(data.productName)).getByRole('button', { name: 'Xóa' }).click();
        expect.soft(dialogSeen).toBe(true);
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
        await expect.soft(cart.cartLink()).toContainText(String(expected.badgeText));
        await expect
          .soft(page.locator('header').getByText(String(expected.badgeText), { exact: true }))
          .toHaveCount(1);
        break;
      }

      case 'B13': {
        await cart.gotoProduct(Number(data.productId));
        // SRS: quantity chỉ nhận số nguyên >= 1, input phải có min/step.
        await expect.soft(cart.quantityInput()).toHaveAttribute('min', '1');
        await expect.soft(cart.quantityInput()).toHaveAttribute('step', '1');

        await cart.setQuantity(0);
        const blocked = await cart
          .quantityInput()
          .evaluate((element: HTMLInputElement) => element.validity.valid === false);
        expect.soft(blocked).toBe(true);

        await cart.addUntilFeedback();
        await cart.openCart();
        const quantities = await cart
          .rows()
          .locator('td:nth-child(3)')
          .allInnerTexts();
        expect
          .soft(quantities.every((value) => Number(value) >= 1))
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
