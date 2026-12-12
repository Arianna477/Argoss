import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("catálogo y acceso", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Combo de 10 fotos" }),
  ).toBeVisible();
  await expect(page.locator("article strong")).toHaveText([/40/, /5/]);
  await expect(page.locator("figure")).toHaveCount(3);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByRole("link", { name: "Acceder", exact: true }).click();
  await page
    .getByLabel(/Clave local/)
    .fill(JSON.parse(readFileSync(".local/accounts.json", "utf8")).client);
  await page.getByText("Entrar").click();
  await expect(page.getByText("Registrar pedido").first()).toBeVisible();
  await expect(page.getByText("Retirar")).toHaveCount(0);
});
