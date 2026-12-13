# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 23120190_A-FR02-login.spec.ts >> A13 Đăng nhập đúng reset bộ đếm
- Location: tests/23120190_A-FR02-login.spec.ts:17:3

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/$/
Received string:  "http://127.0.0.1:5173/login"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    24 × locator resolved to <html lang="en">…</html>
       - unexpected value "http://127.0.0.1:5173/login"

```

```yaml
- banner:
  - link "EShop":
    - /url: /
  - navigation:
    - link "Giỏ hàng":
      - /url: /cart
    - link "Đăng nhập":
      - /url: /login
    - link "Đăng ký":
      - /url: /register
- main:
  - heading "Đăng Ký" [level=2]
  - text: Username
  - textbox [required]: qa.login.mxm8ujeda13lsy1.a13@eshop.com
  - text: Mật khẩu
  - textbox [required]: Qa1234!x
  - link "Quên mật khẩu?":
    - /url: /forgot-password
  - button "Sign In"
  - text: Chưa có tài khoản?
  - link "Đăng ký ngay":
    - /url: /register
  - text: Đăng nhập thất bại. Vui lòng kiểm tra lại.
- contentinfo: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  96  |         await login.login(data.email, data.password);
  97  |         await response;
  98  |         await login.expectLoggedIn(String(expected.visibleText));
  99  |         break;
  100 |       }
  101 | 
  102 |       case 'A07': {
  103 |         await expect.soft(login.emailInput()).toHaveAttribute('type', String(expected.fieldType));
  104 |         await login.login(data.email, data.password);
  105 |         // Không chờ response: browser phải chặn submit nên request count là oracle.
  106 |         expect(loginRequests).toBe(expected.loginRequestCount);
  107 |         await expect(page).toHaveURL(/\/login/);
  108 |         break;
  109 |       }
  110 | 
  111 |       case 'A08': {
  112 |         await login.login(data.email, data.password);
  113 |         expect(loginRequests).toBe(expected.loginRequestCount);
  114 |         const valueMissing = await login
  115 |           .emailInput()
  116 |           .evaluate((element: HTMLInputElement) => element.validity.valueMissing);
  117 |         expect(valueMissing).toBe(true);
  118 |         break;
  119 |       }
  120 | 
  121 |       case 'A09': {
  122 |         await login.login(data.email, data.password);
  123 |         expect(loginRequests).toBe(expected.loginRequestCount);
  124 |         const valueMissing = await login
  125 |           .passwordInput()
  126 |           .evaluate((element: HTMLInputElement) => element.validity.valueMissing);
  127 |         expect(valueMissing).toBe(true);
  128 |         break;
  129 |       }
  130 | 
  131 |       case 'A10': {
  132 |         const response = loginResponse(page);
  133 |         await login.login(data.email, data.password);
  134 |         await response;
  135 |         await expect(login.error()).toBeVisible();
  136 |         await expect(login.error()).toContainText(expected.message);
  137 |         const message = (await login.error().innerText()).toLowerCase();
  138 |         for (const forbidden of expected.forbiddenTexts as string[]) {
  139 |           expect(message).not.toContain(forbidden.toLowerCase());
  140 |         }
  141 |         await expect(page).toHaveURL(/\/login/);
  142 |         break;
  143 |       }
  144 | 
  145 |       case 'A11': {
  146 |         let response = loginResponse(page);
  147 |         await login.login(data.email, data.wrongPassword);
  148 |         await response;
  149 |         await expect(login.error()).toBeVisible();
  150 |         const wrongMessage = await login.error().innerText();
  151 | 
  152 |         response = loginResponse(page);
  153 |         await login.login(data.unknownEmail, data.wrongPassword);
  154 |         await response;
  155 |         await expect(login.error()).toBeVisible();
  156 |         const unknownMessage = await login.error().innerText();
  157 | 
  158 |         expect.soft(unknownMessage).toBe(wrongMessage);
  159 |         for (const forbidden of expected.forbiddenTexts as string[]) {
  160 |           expect(wrongMessage.toLowerCase()).not.toContain(forbidden.toLowerCase());
  161 |         }
  162 |         break;
  163 |       }
  164 | 
  165 |       case 'A12': {
  166 |         await expect.soft(login.passwordInput()).toHaveAttribute(
  167 |           'type',
  168 |           String(expected.fieldType),
  169 |         );
  170 |         await login.passwordInput().fill(data.password);
  171 |         // Input value không phải text node: phải đọc DOM để phát hiện type=text.
  172 |         const plaintextInputs = await page.locator('input').evaluateAll(
  173 |           (inputs, secret) =>
  174 |             inputs.filter((input) => {
  175 |               const element = input as HTMLInputElement;
  176 |               return element.value === secret && element.type !== 'password';
  177 |             }).length,
  178 |           data.password,
  179 |         );
  180 |         expect(plaintextInputs).toBe(0);
  181 |         await expect(page.getByText(data.password)).toHaveCount(0);
  182 |         break;
  183 |       }
  184 | 
  185 |       case 'A13': {
  186 |         const sequence = data.sequence as string[];
  187 |         for (let index = 0; index < sequence.length; index += 1) {
  188 |           const step = sequence[index];
  189 |           const response = loginResponse(page);
  190 |           await login.login(
  191 |             data.email,
  192 |             step === 'correct' ? data.password : data.wrongPassword,
  193 |           );
  194 |           await response;
  195 |           if (step === 'correct') {
> 196 |             await expect(page).toHaveURL(/\/$/);
      |                                ^ Error: expect(page).toHaveURL(expected) failed
  197 |             await expect(page.locator('header')).toContainText(
  198 |               String(expected.visibleText),
  199 |             );
  200 |             if (index < sequence.length - 1) {
  201 |               // Logout thật để lần đăng nhập sau là phiên mới, không reload token cũ.
  202 |               await login.logout();
  203 |               await login.goto();
  204 |             }
  205 |           }
  206 |         }
  207 |         await expect(page.locator('header')).toContainText(String(expected.visibleText));
  208 |         await expect(page.locator('header')).not.toContainText(String(expected.forbiddenText));
  209 |         break;
  210 |       }
  211 | 
  212 |       case 'A14': {
  213 |         const meRequest = page.waitForRequest(
  214 |           (requestEvent) => requestEvent.url().includes(String(expected.requestUrl)),
  215 |           { timeout: 5000 },
  216 |         );
  217 |         const response = loginResponse(page);
  218 |         await login.login(data.email, data.password);
  219 |         await response;
  220 |         const requestEvent = await meRequest;
  221 |         const token = await page.evaluate(
  222 |           (key) => localStorage.getItem(String(key)),
  223 |           expected.tokenStorageKey,
  224 |         );
  225 |         expect(token).toBeTruthy();
  226 |         expect(token!.split('.')).toHaveLength(expected.jwtSegments);
  227 |         expect(requestEvent.headers()['authorization']).toBe(
  228 |           `${expected.authHeaderPrefix}${token}`,
  229 |         );
  230 |         break;
  231 |       }
  232 | 
  233 |       default:
  234 |         throw new Error(`Unhandled case ${testCase.id}`);
  235 |     }
  236 |   });
  237 | }
  238 | 
```