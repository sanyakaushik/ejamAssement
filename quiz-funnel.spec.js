const { test, expect } = require('@playwright/test');

test.setTimeout(120000);

test('BugMD funnel end-to-end', async ({ page }) => {

  // OPEN STORE
  await page.goto(
    'https://bugmd-pest-defense.myshopify.com/',
    { waitUntil: 'domcontentloaded' }
  );

  // WAIT FOR PAGE
  await page.waitForLoadState('networkidle');

  // START QUIZ
  await page.locator('.cta').click();

  // STEP 1
  await expect(page.locator('#step1')).toBeVisible();
  await page.locator('#nextButton').click();

  // STEP 2 ZIP
  await expect(page.locator('#zipInput')).toBeVisible();

  await page.locator('#zipInput').fill('60601');

  await page.waitForTimeout(1500);

  await page.locator('#nextButton').click();

  // WAIT FOR PEST PAGE
  await expect(page.locator('#step4')).toBeVisible({
    timeout: 15000
  });

  // VERIFY PESTS LOADED
  await expect(page.locator('#pestGrid')).toContainText('Spiders');

  // SELECT SPIDERS
  const spidersCard = page
    .locator('.pest', { hasText: 'Spiders' })
    .first();

  await spidersCard.click();

  // SELECT COCKROACHES
  const cockroachCard = page
    .locator('.pest', { hasText: 'Cockroaches' })
    .first();

  await cockroachCard.click();

  // VERIFY SUMMARY
  await expect(page.locator('#summaryItems'))
    .toContainText('Spiders');

  await expect(page.locator('#summaryItems'))
    .toContainText('Cockroaches');

  // GO TO REVIEW PLAN
  await page
    .getByRole('button', { name: /review plan/i })
    .click();

  // WAIT FOR REVIEW PAGE
  await page.waitForTimeout(4000);

  // VERIFY REVIEW PAGE
  await expect(page.locator('body'))
    .toContainText(/plan|checkout|get yours now/i);

  // CLICK FINAL CTA
  const buttons = page.locator('button');

  const count = await buttons.count();

  for (let i = 0; i < count; i++) {
    const text = await buttons.nth(i).innerText();

    if (
      text.toLowerCase().includes('get yours now') ||
      text.toLowerCase().includes('checkout')
    ) {
      await buttons.nth(i).click();
      break;
    }
  }

  // WAIT FOR CART
  await page.waitForTimeout(5000);

  // VERIFY PRODUCT/CART
  await expect(page.locator('body'))
    .toContainText(/BugMD|Pest Defense/i);

});