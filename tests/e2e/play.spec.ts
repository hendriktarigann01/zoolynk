/**
 * Purpose: E2E — parent creates profile, child plays a mission, collection updates.
 * Caller: npx playwright test
 * Dependencies: @playwright/test
 * Main Exports: none.
 * Side Effects: drives a browser against the dev server.
 */

import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

async function answerCurrentMission(page: Page) {
  const makan = page.getByText("Apa makanan ikan badut?");
  const camo = page.getByText("Di mana ikan badut bersembunyi?");

  await expect(makan.or(camo)).toBeVisible({ timeout: 8000 });

  if (await makan.isVisible()) {
    await page.getByRole("button", { name: "Plankton" }).click();
    return;
  }
  await page.getByRole("button", { name: "Anemone" }).click();
}

test("buat profil, mainkan satu misi, lihat koleksi", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Mulai" })).toBeVisible();
  await page.getByRole("button", { name: "Mulai" }).click();

  await page.getByPlaceholder("Nama panggilan").fill("Ari");
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.getByText("★ Ari")).toBeVisible();

  await page.goto("/");
  await page.getByRole("button", { name: "Main" }).click();

  await expect(page.getByText("Ketuk hewannya")).toBeVisible();
  await page.waitForFunction(() => {
    const canvas = document.querySelector("canvas");
    return Boolean(canvas) && canvas!.clientWidth > 200 && canvas!.clientHeight > 400;
  });

  const box = (await page.locator("canvas").boundingBox())!;
  for (const fraction of [0.42, 0.36, 0.48, 0.3, 0.54]) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * fraction);
    if (await page.getByRole("button", { name: "Sudah" }).isVisible()) break;
  }

  await expect(page.getByRole("button", { name: "Sudah" })).toBeVisible();
  await page.getByRole("button", { name: "Sudah" }).click();

  await answerCurrentMission(page);

  await expect(page.getByText("Kartu baru")).toBeVisible();
  await page.getByRole("button", { name: "Lagi" }).click();

  await page.goto("/koleksi");
  await expect(page.getByText("Ikan Badut").first()).toBeVisible();
  await expect(page.getByText("Belum ditemukan").first()).toBeVisible();
});

test("PIN mengunci area orang tua", async ({ page }) => {
  await page.goto("/orang-tua");
  await page.getByPlaceholder("PIN 4 angka").fill("1234");
  await page.getByRole("button", { name: "Buat PIN" }).click();
  await page.goto("/orang-tua");
  await expect(page.getByText("Masukkan PIN")).toBeVisible();
  await page.locator('input[type="password"]').fill("9999");
  await page.getByRole("button", { name: "Buka" }).click();
  await expect(page.getByText("PIN salah")).toBeVisible();
  await page.locator('input[type="password"]').fill("1234");
  await page.getByRole("button", { name: "Buka" }).click();
  await expect(page.getByText("Tambah anak")).toBeVisible();
});
