import { expect, test } from "@playwright/test";

test("PulseBI 2-axis Corbel flow, Settings 4-palette check, zero console errors & responsive QA", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    consoleErrors.push(err.message);
  });

  // 1. Desktop 1280px Light (Pastel default) — "/" redirects directly to Sales Dashboard (vertical page #1)
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("./#/");
  await expect(page).toHaveURL(/#\/sales\/dashboard/);
  await expect(page.locator(".cb")).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".cb")).toHaveAttribute("data-palette", "pastel");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dashboard");
  await expect(page.getByText("Consolidated Key Findings")).toBeVisible();

  // Verify horizontal nav contains ONLY the 3 projects + Compare
  const horizNav = page.getByRole("navigation", { name: "Horizontal project switcher" });
  await expect(horizNav.getByRole("button", { name: /Sales/ })).toBeVisible();
  await expect(horizNav.getByRole("button", { name: /Traffic/ })).toBeVisible();
  await expect(horizNav.getByRole("button", { name: /Customer/ })).toBeVisible();
  await expect(horizNav.getByRole("button", { name: /^Compare$/ })).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/01-sales-dashboard-light-pastel-1280.png", fullPage: true });

  // 1b. Verify Lightbox in Light mode (#06 — solid light theme surface, readable header & drawer)
  await page.goto("./#/sales/gallery/06");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/29-lightbox-sales06-light-1280.png" });
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeHidden();
  await page.goto("./#/sales/dashboard");

  // 2. Switch horizontally to Traffic (stays on Dashboard!) and toggle to Dark theme
  await horizNav.getByRole("button", { name: /Traffic/ }).click();
  await expect(page).toHaveURL(/#\/traffic\/dashboard/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Dashboard");
  await page.keyboard.press("t");
  await page.waitForTimeout(550);
  await expect(page.locator(".cb")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({ path: "docs/screenshots/02-traffic-dashboard-dark-1280.png", fullPage: true });

  // 3. Switch horizontally to Customer (stays on Dashboard + Audit banner!)
  await horizNav.getByRole("button", { name: /Customer/ }).click();
  await expect(page).toHaveURL(/#\/customer\/dashboard/);
  await expect(page.getByText("Audit project:")).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/03-customer-dashboard-dark-1280.png", fullPage: true });

  // 4. Vertical dock navigation on Customer -> Notebook Health
  const verticalDock = page.getByRole("navigation", { name: "Vertical page switcher" });
  await verticalDock.getByRole("button", { name: "Customer Notebook Health" }).click();
  await expect(page).toHaveURL(/#\/customer\/notebook-health/);
  await expect(page.getByText("59.54 %", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Unknown (excluded)" }).click();
  await expect(page.getByText("50.08 %", { exact: true })).toBeVisible();

  // 5. Horizontal switch from Customer Notebook Health -> Sales (maps honestly to Gallery)
  await page.keyboard.press("1");
  await expect(page).toHaveURL(/#\/sales\/gallery/);
  await expect(page.getByText("20 of 20 charts")).toBeVisible();
  await expect(page.getByRole("button", { name: /Live \(20\)/ })).toBeVisible();
  await page.getByRole("button", { name: /Live \(20\)/ }).click();
  await expect(page.getByText("20 of 20 charts")).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/09-gallery-live-all20-dark-1280.png", fullPage: true });
  await page.getByRole("button", { name: /Live \(20\)/ }).click();

  // Inline sub-view PillTabs (Gallery | Story) -> verify Story Mode renders live interactive pie #01 and sunburst #02
  const subViewNav = page.getByRole("navigation", { name: "Sales sub-view switcher" });
  await expect(subViewNav).toBeVisible();
  await subViewNav.getByRole("button", { name: "Story" }).click();
  await expect(page).toHaveURL(/#\/sales\/story/);
  await expect(page.getByText("Live · Interactive Pie").first()).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/10-story-interactive-pie01-dark-1280.png", fullPage: true });

  // Advance to Step 2 in Story Mode -> Interactive Sunburst (#02)
  await page.getByRole("button", { name: "Next chart" }).click();
  await expect(page.getByText("Live · Interactive Sunburst")).toBeVisible();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/12-story-interactive-sunburst02-dark-1280.png", fullPage: true });

  // Lightbox deep link (#02 Sunburst click-to-zoom into Technology)
  await page.goto("./#/sales/gallery/02");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.getByRole("button", { name: /Technology.*Zoom/ }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/13-lightbox-sunburst02-zoomed-dark-1280.png" });
  await page.getByRole("button", { name: "All Categories" }).click();

  // Lightbox deep link (#10 Bjork ScatterBrush: State Sales vs Profit -> brush loss-makers)
  await page.goto("./#/sales/gallery/10");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.getByRole("button", { name: /Brush loss-makers \(10\)/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/14-lightbox-scatter10-brush-dark-1280.png" });

  // Lightbox deep link (#17 Bjork ScatterBrush: Sales vs Profit by Segment -> brush high-ticket)
  await page.goto("./#/sales/gallery/17");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.getByRole("button", { name: /Brush high-ticket/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/16-lightbox-scatter17-segment-dark-1280.png" });

  // Traffic Lightbox deep link (#09 Bjork ScatterBrush: Actual vs Predicted -> brush low-actual)
  await page.goto("./#/traffic/gallery/09");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.getByRole("button", { name: /Brush low-actual rows \(34\)/ }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/15-lightbox-traffic09-scatter-dark-1280.png" });

  // Traffic Lightbox deep link (#01 Bjork DistributionPlot: Page Views + KDE + Threshold)
  await page.goto("./#/traffic/gallery/01");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(850);
  await page.screenshot({ path: "docs/screenshots/17-lightbox-traffic01-dist-dark-1280.png" });

  // Sales Lightbox deep link (#12 Bjork DistributionPlot: Discount Histogram -> 70-80% tail)
  await page.goto("./#/sales/gallery/12");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.getByRole("button", { name: /70–80 % clearance tail/ }).click();
  await page.waitForTimeout(850);
  await page.screenshot({ path: "docs/screenshots/18-lightbox-sales12-dist-dark-1280.png" });

  // Sales Lightbox deep link (#19 Multi-Year Overlay default + year toggles)
  await page.goto("./#/sales/gallery/19");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/19-lightbox-sales19-overlay-dark-1280.png" });

  // Sales Lightbox deep links (#07 Grouped Bar Region & #08 2x2 State per Region Bars — FIXED!)
  await page.goto("./#/sales/gallery/07");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/20-lightbox-sales07-region-bars-dark-1280.png" });

  await page.goto("./#/sales/gallery/08");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/screenshots/21-lightbox-sales08-2x2-bars-dark-1280.png" });

  // Sales Lightbox deep links (#04 Total & Mean Bars, #09 City Treemap, #18 Dual Line, #20 3-Panel Segment)
  await page.goto("./#/sales/gallery/04");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/22-lightbox-sales04-totalmean-dark-1280.png" });

  await page.goto("./#/sales/gallery/09");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/23-lightbox-sales09-treemap-dark-1280.png" });

  await page.goto("./#/sales/gallery/18");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/24-lightbox-sales18-dualline-dark-1280.png" });

  await page.goto("./#/sales/gallery/20");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/25-lightbox-sales20-segments-dark-1280.png" });

  // Traffic Gallery check (11 / 11 Live!) + Lightbox QA (#06 Coolwarm Heatmap, #07 Horizontal RF Importance, #11 Learning Curve)
  await page.goto("./#/traffic/gallery");
  await expect(page.getByRole("button", { name: /Live \(11\)/ })).toBeVisible();

  await page.goto("./#/traffic/gallery/06");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/26-lightbox-traffic06-heatmap-dark-1280.png" });

  await page.goto("./#/traffic/gallery/07");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/27-lightbox-traffic07-importance-dark-1280.png" });

  await page.goto("./#/traffic/gallery/11");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/screenshots/28-lightbox-traffic11-learningcurve-dark-1280.png" });

  await page.keyboard.press("Escape");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeHidden();
  await page.goto("./#/sales/gallery");

  // Lightbox deep link (#03 interactive pie with Loss-makers spotlight + toggle to Pie)
  await page.goto("./#/sales/gallery/03");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeVisible();
  await expect(page.getByText("Order lines per sub-category").first()).toBeVisible();
  await page.getByRole("button", { name: /Loss-makers \(3\)/ }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/06-lightbox-sales-03-dark-1280.png" });

  // Also test #11 Discount Mix interactive pie in Lightbox
  await page.goto("./#/sales/gallery/11");
  await page.getByRole("button", { name: /Spotlight 70–80 % tail/ }).click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "docs/screenshots/11-lightbox-pie11-discount-dark-1280.png" });
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-chart-lightbox="true"]')).toBeHidden();

  // 6. Vertical dock -> Explore, Write-up, Review, Report & Files
  await verticalDock.getByRole("button", { name: "Sales Explore" }).click();
  await expect(page).toHaveURL(/#\/sales\/explore/);

  await verticalDock.getByRole("button", { name: "Sales Write-up" }).click();
  await expect(page).toHaveURL(/#\/sales\/writeup/);
  await expect(page.getByText("On this page")).toBeVisible();

  await verticalDock.getByRole("button", { name: "Sales Report & Files" }).click();
  await expect(page).toHaveURL(/#\/sales\/report/);
  await page.getByRole("navigation", { name: "Sales sub-view switcher" }).getByRole("button", { name: "Downloads" }).click();
  await expect(page).toHaveURL(/#\/sales\/downloads/);
  await expect(page.getByRole("button", { name: /Download Markdown/i })).toBeVisible();

  // 7. Horizontal Compare page
  await horizNav.getByRole("button", { name: /^Compare$/ }).click();
  await expect(page).toHaveURL(/#\/compare/);
  await page.keyboard.press("t"); // switch back to Light
  await page.waitForTimeout(550);
  await page.screenshot({ path: "docs/screenshots/05-compare-light-1280.png", fullPage: true });

  // 8. Corbel Settings page (Profile + 4 Palettes + Sticky Save/Discard bar)
  await verticalDock.getByRole("button", { name: "Settings" }).click();
  await expect(page).toHaveURL(/#\/settings/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Settings");
  await expect(page.getByRole("radio", { name: "Mono" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Pastel" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Ocean" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Sage" })).toBeVisible();
  await page.waitForTimeout(550);
  await page.screenshot({ path: "docs/screenshots/04-settings-palettes-light-1280.png", fullPage: true });

  // Test palette switch to Mono & sticky save bar on profile edit
  await page.getByRole("radio", { name: "Mono" }).click();
  await expect(page.locator(".cb")).toHaveAttribute("data-palette", "mono");
  const nameInput = page.getByLabel("Full name");
  await nameInput.fill("Sanskriti Mishra");
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(page.getByText("You have unsaved changes")).toBeHidden();

  // 9. 1920x1080 Light Mono Sales Dashboard
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("./#/sales/dashboard");
  await page.waitForTimeout(550);
  await page.screenshot({ path: "docs/screenshots/07-sales-dashboard-mono-light-1920.png", fullPage: true });

  // Switch back to Pastel for mobile screenshot
  await page.goto("./#/settings");
  await page.getByRole("radio", { name: "Pastel" }).click();

  // 10. Tablet 768px check (no horizontal overflow)
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("./#/sales/dashboard");
  await page.waitForTimeout(500);
  const overflow768 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow768).toBe(false);

  // 11. Mobile 375px & 320px check (no horizontal overflow)
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./#/sales/dashboard");
  await page.waitForTimeout(500);
  const overflow375 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow375).toBe(false);
  await page.screenshot({ path: "docs/screenshots/08-sales-dashboard-mobile-375.png", fullPage: true });

  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./#/settings");
  await page.waitForTimeout(400);
  const overflow320 = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow320).toBe(false);

  // Zero console / page errors across all routes
  expect(consoleErrors).toEqual([]);
});
