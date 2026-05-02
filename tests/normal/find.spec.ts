import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const URL = "http://localhost:5001/";

// helper realtime search
async function search(page: Page, keyword: string) {
  await page.goto(URL);
  await page.fill("input[type ='search']", keyword);
}

// ===== Find_001 =====
test("Find_001 - Tìm kiếm thành công", async ({ page }) => {
  await search(page, "Bánh kem");

  const productNames = page.locator(".card h5");

  await expect(productNames.first()).toContainText("Bánh kem");
});

// ===== Find_002 =====
test("Find_002 - Không tìm thấy sản phẩm", async ({ page }) => {
  await search(page, "Bún");

  await expect(page.getByText("Không tìm thấy sản phẩm")).toBeVisible();
});

// ===== Find_003 =====
test("Find_003 - Bỏ trống tìm kiếm", async ({ page }) => {
  await search(page, "");

  const productNames = page.locator(".card h5");

  await expect(productNames.first()).toBeVisible();
});

// ===== Find_004 =====
test("Find_004 - Không cho nhập quá 30 ký tự", async ({ page }) => {
  await page.goto(URL);

  const input = page.locator("input[type='search']");

  const longKeyword = "a".repeat(31);

  await input.fill(longKeyword);

  const value = await input.inputValue();

  expect(value.length).toBeLessThanOrEqual(30);
});

// ===== Find_005 =====
test("Find_005 - Trim khoảng trắng", async ({ page }) => {
  await search(page, "   donut   ");

  const productNames = page.locator(".card h5");

  await expect(productNames.first()).toBeVisible();
});
