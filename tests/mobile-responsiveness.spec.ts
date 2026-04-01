import { test, expect, type Page } from "@playwright/test";

const MOBILE_VIEWPORT = { width: 390, height: 720 };
const BASE_URL = "http://localhost:5000";

async function hasHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
}

test.describe("Mobile responsiveness at 390px (iPhone)", () => {
  test.use({ viewport: MOBILE_VIEWPORT });

  test("Homepage has no horizontal overflow", async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1000);
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });

  test("Schedule Pickup form: City/State stack vertically and no overflow", async ({ page }) => {
    await page.goto(`${BASE_URL}/schedule-pickup`);
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1000);

    expect(await hasHorizontalOverflow(page)).toBe(false);

    const pickupBtn = page.locator('[data-testid="button-service-pickup"]');
    await pickupBtn.waitFor({ state: "visible", timeout: 10000 });
    await pickupBtn.click();

    await page.fill('input[id="fullName"]', "Test User");
    await page.fill('input[id="email"]', "test@example.com");
    await page.fill('input[id="phone"]', "3095551234");

    const nextButton = page.locator('[data-testid="button-next"]');
    await nextButton.waitFor({ state: "visible", timeout: 5000 });
    await nextButton.click();
    await page.waitForTimeout(500);

    const cityInput = page.locator('[data-testid="input-city"]');
    const stateInput = page.locator('[data-testid="input-state"]');

    await cityInput.waitFor({ state: "visible", timeout: 10000 });
    await stateInput.waitFor({ state: "visible", timeout: 10000 });

    const cityBox = await cityInput.boundingBox();
    const stateBox = await stateInput.boundingBox();
    expect(cityBox).not.toBeNull();
    expect(stateBox).not.toBeNull();
    if (cityBox && stateBox) {
      expect(stateBox.y).toBeGreaterThan(cityBox.y + cityBox.height - 10);
    }

    expect(await hasHorizontalOverflow(page)).toBe(false);
  });

  test("Referral Portal: City/State stack vertically and no overflow", async ({ page }) => {
    await page.goto(`${BASE_URL}/referral-portal`);
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1000);

    expect(await hasHorizontalOverflow(page)).toBe(false);

    const deliveryBtn = page.locator('[data-testid="button-fulfillment-delivery"]');
    await deliveryBtn.waitFor({ state: "visible", timeout: 10000 });
    await deliveryBtn.click();

    await page.fill('[data-testid="input-agency-email"]', "notfound@test-mobile.invalid");
    await page.click('[data-testid="button-agency-lookup"]');
    await page.waitForTimeout(2000);

    const agencyNameInput = page.locator('[data-testid="input-agency-name"]');
    if (await agencyNameInput.isVisible()) {
      await agencyNameInput.fill("Test Agency");
      await page.fill('[data-testid="input-agency-phone"]', "3095551234");
    }

    await page.fill('[data-testid="input-case-manager-name"]', "Test Manager");

    const nextButton = page.locator('[data-testid="button-next"]');
    await nextButton.waitFor({ state: "visible", timeout: 5000 });
    await nextButton.click();
    await page.waitForTimeout(500);

    const cityInput = page.locator('[data-testid="input-city"]');
    const stateInput = page.locator('[data-testid="input-state"]');

    await cityInput.waitFor({ state: "visible", timeout: 10000 });
    await stateInput.waitFor({ state: "visible", timeout: 10000 });

    const cityBox = await cityInput.boundingBox();
    const stateBox = await stateInput.boundingBox();
    expect(cityBox).not.toBeNull();
    expect(stateBox).not.toBeNull();
    if (cityBox && stateBox) {
      expect(stateBox.y).toBeGreaterThan(cityBox.y + cityBox.height - 10);
    }

    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
});
