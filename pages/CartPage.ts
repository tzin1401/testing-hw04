import { expect, Locator, Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async gotoProduct(productId: number): Promise<void> {
    await this.page.goto(`/product/${productId}`);
    await expect(this.addButton()).toBeVisible();
  }

  quantityInput(): Locator {
    // Input số lượng không có label gắn kết; dùng type là selector ổn định nhất.
    return this.page.locator('input[type="number"]');
  }

  addButton(): Locator {
    return this.page.getByRole('button', { name: 'Thêm vào giỏ hàng' });
  }

  addedButton(): Locator {
    return this.page.getByRole('button', { name: 'Đã thêm' });
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput().fill(String(quantity));
  }

  async clickAddOnce(): Promise<void> {
    await this.addButton().click();
  }

  /**
   * SUT hiện nuốt click đầu (xem docs/recon.md). Helper click tối đa 2 lần
   * cho đến khi có feedback; B02 vẫn kiểm riêng click đầu.
   */
  async addUntilFeedback(maxClicks = 2): Promise<void> {
    const currentText = await this.addButton().innerText().catch(() => '');
    if (currentText === 'Đã thêm') {
      await expect(this.addButton()).toHaveText('Thêm vào giỏ hàng', { timeout: 3000 });
    }
    for (let i = 0; i < maxClicks; i += 1) {
      await this.addButton().click();
      try {
        await expect(this.addedButton()).toBeVisible({ timeout: 1500 });
        return;
      } catch {
        // click bị nuốt, thử lại
      }
    }
    await expect(this.addedButton()).toBeVisible({ timeout: 1500 });
  }

  async openCart(): Promise<void> {
    await this.page.locator('header').getByRole('link', { name: /Giỏ hàng/ }).click();
    await expect(this.page).toHaveURL('/cart');
  }

  async goHome(): Promise<void> {
    await this.page.locator('header').getByRole('link', { name: /EShop/ }).click();
    await expect(this.page).toHaveURL(/\/$/);
  }

  async goToProductFromHome(productId: number): Promise<void> {
    await this.page.locator(`main a[href="/product/${productId}"]`).first().click();
    await expect(this.page).toHaveURL(`/product/${productId}`);
  }

  rows(): Locator {
    return this.page.locator('tbody tr');
  }

  row(productName: string): Locator {
    return this.rows().filter({ hasText: productName });
  }

  headers(): Locator {
    return this.page.locator('thead th');
  }

  cartLink(): Locator {
    return this.page.locator('header').getByRole('link', { name: /Giỏ hàng/ });
  }
}
