import { test, expect } from '../fixtures/runInfo';
import { loadCases, uniqueToken, withUnique } from '../helpers/data';
import { registerUser } from '../helpers/api';
import { LoginPage } from '../pages/LoginPage';

const cases = loadCases('A-FR02.cases.json');

function loginResponse(page: import('@playwright/test').Page, timeout = 10_000) {
  return page.waitForResponse(
    (response) =>
      response.url().includes('/api/login') && response.request().method() === 'POST',
    { timeout },
  );
}

for (const testCase of cases) {
  test(`${testCase.id} ${testCase.title}`, async ({ page, request }) => {
    const unique = uniqueToken(testCase.id);
    const data = withUnique(testCase.data, unique) as Record<string, any>;
    const expected = withUnique(testCase.expected, unique) as Record<string, any>;

    const login = new LoginPage(page);
    let loginRequests = 0;
    page.on('request', (requestEvent) => {
      if (requestEvent.url().includes('/api/login') && requestEvent.method() === 'POST') {
        loginRequests += 1;
      }
    });

    if (data.accountMode === 'fresh') {
      await registerUser(request, data.email, data.password);
    }

    await login.goto();

    switch (testCase.id) {
      case 'A01': {
        await login.login(data.email, data.password);
        await login.expectLoggedIn(String(expected.visibleText));
        const token = await page.evaluate(() => localStorage.getItem('token'));
        expect(token).toBeTruthy();
        expect(token!.split('.')).toHaveLength(expected.jwtSegments);
        break;
      }

      case 'A02':
      case 'A03': {
        for (let i = 0; i < data.wrongAttempts; i += 1) {
          const response = loginResponse(page);
          await login.login(data.email, data.wrongPassword);
          await response;
        }
        await expect(login.error()).toContainText(expected.message);
        const response = loginResponse(page);
        await login.login(data.email, data.password);
        await response;
        await login.expectLoggedIn(String(expected.visibleText));
        await expect(page.locator('header')).not.toContainText(String(expected.forbiddenText));
        break;
      }

      case 'A04':
      case 'A05': {
        for (let i = 0; i < data.wrongAttempts; i += 1) {
          const response = loginResponse(page);
          await login.login(data.email, data.wrongPassword);
          await response;
        }
        await expect(login.error()).toBeVisible();

        // Đúng mật khẩu ngay trong thời gian khóa phải bị từ chối.
        const response = loginResponse(page);
        await login.login(data.email, data.password);
        await response;
        await expect(page).toHaveURL(/\/login/);
        await expect(login.error()).toBeVisible();
        if (expected.notVisibleText) {
          await expect(page.locator('header')).not.toContainText(String(expected.notVisibleText));
        }
        break;
      }

      case 'A06': {
        test.setTimeout(60_000);
        for (let i = 0; i < data.wrongAttempts; i += 1) {
          const response = loginResponse(page);
          await login.login(data.email, data.wrongPassword);
          await response;
        }
        await expect(login.error()).toBeVisible();

        // Ngoại lệ duy nhất được phép: chờ hết khóa 30 giây (+2 giây biên).
        await page.waitForTimeout(Number(data.waitMs) + 2000);

        const response = loginResponse(page);
        await login.login(data.email, data.password);
        await response;
        await login.expectLoggedIn(String(expected.visibleText));
        break;
      }

      case 'A07': {
        await expect.soft(login.emailInput()).toHaveAttribute('type', String(expected.fieldType));
        await login.login(data.email, data.password);
        // Không chờ response: browser phải chặn submit nên request count là oracle.
        expect(loginRequests).toBe(expected.loginRequestCount);
        await expect(page).toHaveURL(/\/login/);
        break;
      }

      case 'A08': {
        await login.login(data.email, data.password);
        expect(loginRequests).toBe(expected.loginRequestCount);
        const valueMissing = await login
          .emailInput()
          .evaluate((element: HTMLInputElement) => element.validity.valueMissing);
        expect(valueMissing).toBe(true);
        break;
      }

      case 'A09': {
        await login.login(data.email, data.password);
        expect(loginRequests).toBe(expected.loginRequestCount);
        const valueMissing = await login
          .passwordInput()
          .evaluate((element: HTMLInputElement) => element.validity.valueMissing);
        expect(valueMissing).toBe(true);
        break;
      }

      case 'A10': {
        const response = loginResponse(page);
        await login.login(data.email, data.password);
        await response;
        await expect(login.error()).toBeVisible();
        await expect(login.error()).toContainText(expected.message);
        const message = (await login.error().innerText()).toLowerCase();
        for (const forbidden of expected.forbiddenTexts as string[]) {
          expect(message).not.toContain(forbidden.toLowerCase());
        }
        await expect(page).toHaveURL(/\/login/);
        break;
      }

      case 'A11': {
        let response = loginResponse(page);
        await login.login(data.email, data.wrongPassword);
        await response;
        await expect(login.error()).toBeVisible();
        const wrongMessage = await login.error().innerText();

        response = loginResponse(page);
        await login.login(data.unknownEmail, data.wrongPassword);
        await response;
        await expect(login.error()).toBeVisible();
        const unknownMessage = await login.error().innerText();

        expect.soft(unknownMessage).toBe(wrongMessage);
        for (const forbidden of expected.forbiddenTexts as string[]) {
          expect(wrongMessage.toLowerCase()).not.toContain(forbidden.toLowerCase());
        }
        break;
      }

      case 'A12': {
        await expect.soft(login.passwordInput()).toHaveAttribute(
          'type',
          String(expected.fieldType),
        );
        await login.passwordInput().fill(data.password);
        // Input value không phải text node: phải đọc DOM để phát hiện type=text.
        const plaintextInputs = await page.locator('input').evaluateAll(
          (inputs, secret) =>
            inputs.filter((input) => {
              const element = input as HTMLInputElement;
              return element.value === secret && element.type !== 'password';
            }).length,
          data.password,
        );
        expect(plaintextInputs).toBe(0);
        await expect(page.getByText(data.password)).toHaveCount(0);
        break;
      }

      case 'A13': {
        const sequence = data.sequence as string[];
        for (let index = 0; index < sequence.length; index += 1) {
          const step = sequence[index];
          const response = loginResponse(page);
          await login.login(
            data.email,
            step === 'correct' ? data.password : data.wrongPassword,
          );
          await response;
          if (step === 'correct') {
            await expect(page).toHaveURL(/\/$/);
            await expect(page.locator('header')).toContainText(
              String(expected.visibleText),
            );
            if (index < sequence.length - 1) {
              // Logout thật để lần đăng nhập sau là phiên mới, không reload token cũ.
              await login.logout();
              await login.goto();
            }
          }
        }
        await expect(page.locator('header')).toContainText(String(expected.visibleText));
        await expect(page.locator('header')).not.toContainText(String(expected.forbiddenText));
        break;
      }

      case 'A14': {
        const meRequest = page.waitForRequest(
          (requestEvent) => requestEvent.url().includes(String(expected.requestUrl)),
          { timeout: 5000 },
        );
        const response = loginResponse(page);
        await login.login(data.email, data.password);
        await response;
        const requestEvent = await meRequest;
        const token = await page.evaluate(
          (key) => localStorage.getItem(String(key)),
          expected.tokenStorageKey,
        );
        expect(token).toBeTruthy();
        expect(token!.split('.')).toHaveLength(expected.jwtSegments);
        expect(requestEvent.headers()['authorization']).toBe(
          `${expected.authHeaderPrefix}${token}`,
        );
        break;
      }

      default:
        throw new Error(`Unhandled case ${testCase.id}`);
    }
  });
}
