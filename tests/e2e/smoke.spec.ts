import { expect, test } from "@playwright/test";

test("full PulseBI acceptance flow, zero console errors, responsive checks & screenshots", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(err.message);
  });

  // 1. Desktop 1280px Dark (Home)
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./#/");
  await expect(page.locator(".cb")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Analytics Portfolio Dashboard");
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/01-home-dark-1280.png", fullPage: true });

  // 2. Sales Overview + finding -> lightbox
  await page.goto("./#/sales/overview");
  await expect(page.getByText("Consolidated Key Findings")).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/02-sales-overview-dark-1280.png", fullPage: true });

  // 3. Sales Gallery (20 charts) + Lightbox deep link (#03 with caveat & annotations)
  await page.goto("./#/sales/gallery");
  await expect(page.getByText("20 of 20 charts")).toBeVisible();
  await page.goto("./#/sales/gallery/03");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await expect(page.getByText("Order lines per sub-category").first()).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/03-lightbox-sales-03-dark-1280.png" });

  // Close lightbox with Escape
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeHidden();

  // 4. Keyboard project switching: '2' -> Traffic Gallery (preserves tab)
  await page.keyboard.press("2");
  await expect(page).toHaveURL(/#\/traffic\/gallery/);
  await expect(page.getByText("11 of 11 charts")).toBeVisible();

  // 5. Traffic Explore (Benchmark, Reported vs Reproduced, 7x7 Heatmap, Overfitting Gauge)
  await page.goto("./#/traffic/explore");
  await expect(page.getByText("Reported vs Reproduced Metrics")).toBeVisible();
  await expect(page.getByText("Interactive 7×7 Correlation Matrix")).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/04-traffic-explore-dark-1280.png", fullPage: true });

  // 6. Keyboard project switching: '3' from Gallery -> Customer Notebook Health (honest fallback)
  await page.goto("./#/traffic/gallery");
  await page.keyboard.press("3");
  await expect(page).toHaveURL(/#\/customer\/notebook-health/);
  await expect(page.getByText("Audit project:")).toBeVisible();
  // Verify live Imputation Impact calculator defaults to median (59.54 %) and updates to 50.08 %
  await expect(page.getByText("59.54 %", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Unknown (excluded)" }).click();
  await expect(page.getByText("50.08 %", { exact: true })).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/05-customer-health-dark-1280.png", fullPage: true });

  // 7. Write-up renderer
  await page.goto("./#/sales/writeup");
  await expect(page.getByText("On this page")).toBeVisible();
  await page.waitForTimeout(400);

  // 8. Downloads centre
  await page.goto("./#/sales/downloads");
  await expect(page.getByRole("button", { name: /Download Markdown/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /Download Images ZIP/i })).toBeVisible();

  // 9. Toggle Light Theme at 1920x1080
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("./#/");
  await page.keyboard.press("t");
  await page.waitForTimeout(550);
  await expect(page.locator(".cb")).toHaveAttribute("data-theme", "light");
  await page.screenshot({ path: "docs/screenshots/06-home-light-1920.png", fullPage: true });

  // 10. Tablet 768px check (no horizontal overflow)
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("./#/sales/explore");
  await page.waitForTimeout(500);
  const overflow768 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow768).toBe(false);
  await page.screenshot({ path: "docs/screenshots/07-sales-explore-light-768.png" });

  // 11. Mobile 375px & 320px check (no horizontal overflow)
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./#/");
  await page.waitForTimeout(500);
  const overflow375 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow375).toBe(false);
  await page.screenshot({ path: "docs/screenshots/08-home-light-375.png", fullPage: true });

  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./#/sales/overview");
  await page.waitForTimeout(400);
  const overflow320 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow320).toBe(false);

  // Zero console / page errors across all routes
  expect(consoleErrors).toEqual([]);
});
