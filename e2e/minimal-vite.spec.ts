import { test, expect } from "@playwright/test";

test("route error reaches mock Sentry", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Trigger route error" }).click();

  await expect(page.getByText("Route error captured.")).toBeVisible();

  await expect
    .poll(async () =>
      page.evaluate(
        () => window.__telemetryMockSentry__?.captures.length ?? 0,
      ),
    )
    .toBeGreaterThanOrEqual(1);
});
