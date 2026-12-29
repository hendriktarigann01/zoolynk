/**
 * Purpose: E2E — guest onboarding, minimap, story slides, foraging mini-game, multi-quiz, 2D collection, parent PIN.
 * Caller: npx playwright test
 * Dependencies: @playwright/test
 * Main Exports: none.
 * Side Effects: drives a browser against the server.
 */

import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

async function answerCurrentQuiz(page: Page) {
  const makan = page.getByText("Apa makanan ikan badut?");
  const camo = page.getByText("Di mana ikan badut bersembunyi?");

  await expect(makan.or(camo)).toBeVisible({ timeout: 8000 });

  if (await makan.isVisible()) {
    await page.getByRole("button", { name: "Plankton" }).click();
    return;
  }
  await page.getByRole("button", { name: "Anemone" }).click();
}

test("tamu pilih umur, jelajah open map sampai cerita, mini-game pakan, kuis, dan koleksi", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Main" })).toBeVisible();
  await page.getByRole("button", { name: "Main" }).click();

  await expect(page.getByText("Umurmu?")).toBeVisible();
  await page.getByRole("button", { name: /5–6/ }).click();
  await expect(page.getByText("Terumbu Karang")).toBeVisible();
  await expect(page.getByText("Hutan Tropis Indonesia")).toBeVisible();
  await expect(page.getByText("Sungai & Rawa")).toBeVisible();
  await page.getByRole("button", { name: /Terumbu Karang/ }).click();

  await expect(page.getByRole("application", { name: "Kendali arah" })).toBeVisible({
    timeout: 10000,
  });
  await expect(page.getByRole("button", { name: "Kembali" })).toContainText("0/20");
  await expect(page.getByRole("button", { name: "Naik" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Turun" })).toBeVisible();

  await page.getByRole("button", { name: "Buka peta terumbu" }).click();
  await expect(page.getByText("Peta Terumbu")).toBeVisible();
  await expect(page.getByText("Belum (20)")).toBeVisible();
  await page.getByRole("button", { name: "Tutup" }).click();
  await expect(page.getByText("Peta Terumbu")).toBeHidden();

  await page.waitForFunction(() => {
    const canvas = document.querySelector("canvas");
    return Boolean(canvas) && canvas!.clientWidth > 200 && canvas!.clientHeight > 400;
  });

  await page.keyboard.down("ArrowUp");
  await expect(page.getByRole("button", { name: "Amati Ikan Badut" })).toBeVisible({
    timeout: 8000,
  });
  await page.keyboard.up("ArrowUp");

  const joystickBox = await page.getByRole("application", { name: "Kendali arah" }).boundingBox();
  expect(joystickBox).not.toBeNull();
  expect(joystickBox!.width).toBeGreaterThanOrEqual(108);

  await page.getByRole("button", { name: "Amati Ikan Badut" }).click();
  await expect(page.getByText("Laguna Anemon · Cerita 1/3")).toBeVisible();
  await expect(page.locator('img[alt="Ikan Badut"]')).toBeVisible();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await expect(page.getByText("Laguna Anemon · Cerita 2/3")).toBeVisible();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await expect(page.getByText("Laguna Anemon · Cerita 3/3")).toBeVisible();
  await page.getByRole("button", { name: "Mulai Tantangan" }).click();

  await expect(page.getByText("Tantangan 1 / 3")).toBeVisible();
  await expect(page.getByText("Bantu ikan badut menangkap plankton!")).toBeVisible();
  await expect(page.getByText("Ketuk 3× Plankton")).toBeVisible();
  await page.waitForTimeout(6200);
  await expect(page.getByText("Bantu ikan badut menangkap plankton!")).toBeVisible();
  const planktonBtns = page.getByRole("button", { name: "Plankton", exact: true });
  await expect(planktonBtns).toHaveCount(3);
  await planktonBtns.nth(0).click();
  await planktonBtns.nth(1).click();
  await planktonBtns.nth(2).click();

  await expect(page.getByText("Tantangan 2 / 3")).toBeVisible({ timeout: 8000 });
  await answerCurrentQuiz(page);

  await expect(page.getByText("Tantangan 3 / 3")).toBeVisible({ timeout: 8000 });
  await answerCurrentQuiz(page);

  await expect(page.getByText("Kartu baru")).toBeVisible({ timeout: 8000 });
  await page.getByRole("button", { name: "Jelajah lagi" }).click();
  await expect(page.getByRole("button", { name: "Kembali" })).toContainText("1/20");

  await page.goto("/");
  await page.getByRole("button", { name: "Main" }).click();
  await expect(page.getByText("Terumbu Karang")).toBeVisible();
  await expect(page.getByText("Hutan Tropis Indonesia")).toBeVisible();
  await expect(page.getByText("Sungai & Rawa")).toBeVisible();
  await page.getByRole("button", { name: /Terumbu Karang/ }).click();
  await expect(page).toHaveURL(/\/play\?region=terumbu-karang/);

  await page.goto("/play?region=hutan-tropis-asia");
  await expect(page.getByRole("button", { name: "Kembali" })).toContainText("/20", {
    timeout: 10000,
  });

  await page.goto("/play?region=sungai-danau-rawa");
  await expect(page.getByRole("button", { name: "Kembali" })).toContainText("/20", {
    timeout: 10000,
  });

  await page.goto("/koleksi");
  await expect(page.getByText("Ikan Badut").first()).toBeVisible();
  await expect(page.locator('img[alt="Ikan Badut"]')).toBeVisible();
  await expect(page.getByText("Belum ditemukan").first()).toBeVisible();
  await page.getByRole("button", { name: /Ikan Badut/ }).click();
  await expect(page.getByText("Cerita Hewan")).toBeVisible();
  await page.getByRole("button", { name: "Tutup" }).click();

  await page.getByRole("button", { name: /Main Memori/ }).click();
  await expect(page.getByRole("dialog", { name: "Memori Kartu Satwa" })).toBeVisible();
  await page.getByRole("button", { name: "Tutup memori" }).click();
});

async function passAdultGate(page: Page) {
  const gateTitle = page.getByText("Verifikasi Orang Tua");
  await expect(gateTitle).toBeVisible();
  const expr = await page.getByText(/\d+\s*×\s*\d+\s*=\s*\?/).innerText();
  const match = expr.match(/(\d+)\s*×\s*(\d+)/);
  if (!match) throw new Error(`Unexpected adult gate prompt: ${expr}`);
  const answer = String(Number(match[1]) * Number(match[2]));
  await page.getByLabel("Jawaban verifikasi orang tua").fill(answer);
  await page.getByRole("button", { name: "Buka Area Orang Tua" }).click();
}

test("PIN mengunci area orang tua dan tambah profil anak", async ({ page }) => {
  await page.goto("/orang-tua");
  await passAdultGate(page);
  await page.getByPlaceholder("Nama panggilan").fill("Ari");
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.getByText("Ari", { exact: true })).toBeVisible();

  await page.getByLabel("Buat PIN 4 angka").fill("1234");
  await page.getByRole("button", { name: "Buat PIN" }).click();
  await page.goto("/orang-tua");
  await expect(page.getByText("Masukkan PIN")).toBeVisible();
  await page.getByLabel("Masukkan PIN 4 angka").fill("9999");
  await page.getByRole("button", { name: "Buka" }).click();
  await expect(page.getByText("PIN salah")).toBeVisible();
  await page.getByLabel("Masukkan PIN 4 angka").fill("1234");
  await page.getByRole("button", { name: "Buka" }).click();
  await expect(page.getByText("Tambah anak")).toBeVisible();
});

test("halaman daftar wajib persetujuan orang tua dan area orang tua tampilkan ringkasan", async ({
  page,
}) => {
  await page.goto("/daftar");
  await page.getByPlaceholder("Email orang tua").fill("ibu@example.com");
  await page.getByPlaceholder("Kata sandi (min. 6)").fill("rahasia123");

  const submitButton = page.getByRole("button", { name: "Daftar" });
  await expect(submitButton).toBeDisabled();

  await page.locator('input[type="checkbox"]').check();
  await expect(submitButton).toBeEnabled();

  await page.goto("/masuk");
  await expect(page.getByRole("button", { name: "Masuk" })).toBeVisible();

  await page.goto("/orang-tua");
  await passAdultGate(page);
  await page.getByPlaceholder("Nama panggilan").fill("Budi");
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.getByText(/0 \/ 60 hewan · 0 menit/)).toBeVisible();
});
