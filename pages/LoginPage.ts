import { expect, Locator, Page } from '@playwright/test';

/**
 * Login page của frontend-web.
 * Lưu ý: label "Username"/"Mật khẩu" không gắn htmlFor nên getByLabel trả 0;
 * dùng thứ tự input trong form (đã xác nhận ở docs/recon.md).
 */
export class LoginPage {
  constructor(private readonly page: Page) {}

  emailInput(): Locator {
    return this.page.locator('form input').nth(0);
  }

  passwordInput(): Locator {
    return this.page.locator('form input').nth(1);
  }

  submitButton(): Locator {
    return this.page.getByRole('button', { name: 'Sign In' });
  }

  error(): Locator {
    return this.page.getByText(/Đăng nhập thất bại|Tài khoản đã bị khóa/i).first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.emailInput()).toBeVisible();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput().fill(email);
    await this.passwordInput().fill(password);
    await this.submitButton().click();
  }

  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: 'Thoát' }).click();
    await expect(this.page.getByRole('link', { name: 'Đăng nhập' })).toBeVisible();
    const token = await this.page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  }

  async expectLoggedIn(name = 'QA Login'): Promise<void> {
    await expect(this.page).toHaveURL(/\/$/);
    await expect(this.page.locator('header')).toContainText(`Chào, ${name}`);
  }
}
