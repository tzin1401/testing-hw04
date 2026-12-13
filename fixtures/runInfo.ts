import { test as base } from '@playwright/test';

/**
 * Gắn "Run by" + timestamp ISO vào mọi test để HTML report chính thức
 * (do sinh viên chạy) luôn có đủ evidence. Không ghi report ở đây.
 */
export const test = base.extend<{ runInfo: void }>({
  runInfo: [
    async ({}, use, testInfo) => {
      testInfo.annotations.push({ type: 'Run by', description: '23120190' });
      testInfo.annotations.push({ type: 'Run at', description: new Date().toISOString() });
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
