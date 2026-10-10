const { test } = require('playwright/test');

test('capture jade UI', async ({ page }) => {
  page.on('console', (message) => console.log(`console:${message.type()}:${message.text()}`));
  page.on('pageerror', (error) => console.log(`pageerror:${error.stack || error.message}`));
  page.on('requestfailed', (request) => console.log(`requestfailed:${request.url()}:${request.failure()?.errorText}`));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:4187', { waitUntil: 'networkidle' });
  await page.waitForTimeout(5000);
  console.log(`scene:${await page.evaluate(() => window.cc?.director?.getScene?.()?.name || 'none')}`);
  await page.screenshot({ path: '/Users/lee/Desktop/Lee/DreamChasers/tmp-hulebu-jade-login-playwright.png' });
});
