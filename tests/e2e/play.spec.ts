/**
 * Purpose: E2E flow — home, cari, amati, misi, koleksi, collection book (PRD §5).
 * Caller: npx playwright test
 * Dependencies: @playwright/test
 * Main Exports: none.
 * Side Effects: drives a browser against the dev server.
 */

import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("tamatkan satu misi dan lihat kartu di koleksi", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "5" }).click();
  await page.getByRole("button", { name: "Main" }).click();

  await expect(page.getByText("Ketuk hewannya")).toBeVisible();

  await page.waitForFunction(() => {
    const canvas = document.querySelector("canvas");
    return Boolean(canvas) && canvas!.clientWidth > 200 && canvas!.clientHeight > 400;
  });

  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  if (!box) throw new Error("canvas not found");

  for (const fraction of [0.36, 0.42, 0.48, 0.3, 0.54]) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * fraction);
    if (await page.getByRole("button", { name: "Sudah" }).isVisible()) break;
  }

  await expect(page.getByRole("button", { name: "Sudah" })).toBeVisible();
  await page.getByRole("button", { name: "Sudah" }).click();

  await expect(page.getByText("Apa makanan ikan badut?")).toBeVisible();
  await page.getByRole("button", { name: "Plankton" }).click();

  await expect(page.getByText("Kartu baru")).toBeVisible();
  await page.getByRole("button", { name: "Lagi" }).click();
  await expect(page.getByText("Ketuk hewannya")).toBeVisible();

  await page.goto("/koleksi");
  await expect(page.getByText("Ikan Badut").first()).toBeVisible();
});
