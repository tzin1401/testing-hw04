import { APIRequestContext } from '@playwright/test';

export const API_URL = process.env.API_URL ?? 'http://127.0.0.1:3000';
export const WEB_URL = process.env.WEB_URL ?? 'http://127.0.0.1:5173';
export const ADMIN_URL = process.env.ADMIN_URL ?? 'http://127.0.0.1:5174';

export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL ?? 'admin@eshop.com';
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? 'Admin123!';
export const USER_EMAIL = process.env.E2E_USER_EMAIL ?? 'test@eshop.com';
export const USER_PASSWORD = process.env.E2E_USER_PASSWORD ?? 'Test1234!';

export async function registerUser(
  request: APIRequestContext,
  email: string,
  password: string,
  name = 'QA Login',
): Promise<void> {
  const response = await request.post(`${API_URL}/api/register`, {
    data: { name, email, password },
  });
  if (!response.ok()) {
    throw new Error(`Register failed (${response.status()}): ${await response.text()}`);
  }
}

export async function loginToken(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const response = await request.post(`${API_URL}/api/login`, {
    data: { email, password },
  });
  if (!response.ok()) {
    throw new Error(`Login failed (${response.status()}): ${await response.text()}`);
  }
  const body = (await response.json()) as { token?: string };
  if (!body.token) throw new Error('Login response missing token');
  return body.token;
}
