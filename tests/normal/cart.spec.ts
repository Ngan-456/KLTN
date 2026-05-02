import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const URL = "http://localhost:5001/";

// ===== helper =====
async function login(page: Page) {
  await page.goto("http://localhost:5001/auth");

  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Thungandn04@");

  await page.click("button[type='submit']");
}

async function goHome(page: Page) {
  await page.goto(URL);
}

// ===== Cart_001 =====
test("Cart_001 - Thêm vào giỏ hàng thành công", async ({ page }) => {
  await login(page);

  await expect(page).toHaveURL(/\/$/);

  const cartBadge = page.locator(".cart-badge");

  let beforeCount = 0;

  if ((await cartBadge.count()) > 0) {
    const before = await cartBadge.textContent();
    beforeCount = Number(before || "0");
  }

  const product = page.locator(".card").filter({ hasText: "Bánh mì phô mai" });

  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await addBtn.click(); // 🔥 FIX

  // chờ badge update
  await expect(async () => {
    const text = await cartBadge.textContent();
    const count = Number(text || "0");
    expect(count).toBeGreaterThanOrEqual(beforeCount + 1);
  }).toPass({ timeout: 10000 });

  const after = await cartBadge.textContent();
  const afterCount = Number(after || "0");

  expect(afterCount).toBeGreaterThanOrEqual(beforeCount + 1);
});

// ===== Cart_002 =====
test("Cart_002 - Sản phẩm hết hàng", async ({ page }) => {
  await login(page);
  await goHome(page);

  const product = page.locator(".card").filter({ hasText: "Hết hàng" }).first();

  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await expect(addBtn).toBeDisabled();
});

// ===== Cart_003 =====
test("Cart_003 - Không vượt quá tồn kho", async ({ page }) => {
  await login(page);
  await goHome(page);

  const product = page.locator(".card").filter({ hasText: "Bánh mì phô mai" });

  const plusBtn = product.locator("[data-testid^='btn-plus']");

  // 👉 click cho đến khi bị disable
  while (await plusBtn.isEnabled()) {
    await plusBtn.click();
  }

  // 👉 verify
  await expect(plusBtn).toBeDisabled();
});

// ===== Cart_004 =====
test("Cart_004 - Chưa đăng nhập", async ({ page }) => {
  await page.goto("http://localhost:5001/");

  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");

  // 👇 bắt dialog kiểu listener
  page.on("dialog", async (dialog) => {
    expect(dialog.message()).toBe(
      "Vui lòng đăng nhập để thêm sản phẩm vào giỏ.",
    );
    await dialog.accept();
  });

  // 👇 click sẽ KHÔNG bị block nữa
  await addBtn.click();
});
