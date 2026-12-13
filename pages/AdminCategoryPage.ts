import { expect, Locator, Page } from '@playwright/test';
import { ADMIN_URL } from '../helpers/api';

export class AdminCategoryPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(ADMIN_URL);
    await expect(this.page.locator('body')).toBeVisible();
  }

  loginButton(): Locator {
    return this.page.getByRole('button', { name: 'Login' });
  }

  heading(): Locator {
    return this.page.getByRole('heading', { name: 'Quản lý Danh mục' });
  }

  sidebarItem(name: string): Locator {
    return this.page.locator('li').filter({ hasText: name }).first();
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.getByPlaceholder('Email').fill(email);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.loginButton().click();
    await expect(this.page.getByText('EShop Admin')).toBeVisible();
  }

  async openCategories(): Promise<void> {
    await this.sidebarItem('Danh mục').click();
    await expect(this.heading()).toBeVisible();
  }

  newCategoryInput(): Locator {
    return this.page.getByPlaceholder('Tên danh mục mới');
  }

  addButton(): Locator {
    return this.page.getByRole('button', { name: 'Thêm mới' });
  }

  async add(name: string): Promise<void> {
    await this.newCategoryInput().fill(name);
    await this.addButton().click();
  }

  rows(): Locator {
    return this.page.locator('tbody tr');
  }

  row(name: string): Locator {
    return this.rows().filter({ hasText: name });
  }

  async delete(name: string): Promise<void> {
    await this.row(name).getByRole('button', { name: 'Xóa' }).click();
  }
}
