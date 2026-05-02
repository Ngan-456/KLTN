import { test } from "../../src/hooks/globalHooks";
import { expect } from "@playwright/test";

const URL = "http://localhost:5001/auth"; // 🔥 đổi lại link của bạn

// ===== Login_001 =====
test("Login_001 - Đăng nhập thành công", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Thungandn04@");

  await page.click("button[type='submit']");

  await expect(page).toHaveURL("http://localhost:5001/");
  // hoặc check element homepage
});

// ===== Login_002 =====
test("Login_002 - Bỏ trống Email", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='password']", "Thungandn04@");

  await page.click("button[type='submit']");

  await expect(page.locator("text=Email là bắt buộc")).toBeVisible();
});

// ===== Login_003 =====
test("Login_003 - Email chưa đăng kí", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='email']", "test1@gmail.com");
  await page.fill("input[name='password']", "Test12@");

  await page.click("button[type='submit']");

  await expect(
    page.locator("text=Email hoặc mật khẩu không đúng!"),
  ).toBeVisible();
});

// ===== Login_004 =====
test("Login_004 - Email sai định dạng", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='email']", "test@gmail"); // sai format
  await page.fill("input[name='password']", "123456");

  await page.click("button[type='submit']");

  await expect(page.locator("text=Email không đúng định dạng")).toBeVisible();
});

// ===== Login_005 =====
test("Login_005 - Bỏ trống Password", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='email']", "thungandn04@gmail.com");

  await page.click("button[type='submit']");

  await expect(page.locator("text=Mật khẩu là bắt buộc")).toBeVisible();
});

// ===== Login_006 =====
test("Login_006 - Sai mật khẩu", async ({ page }) => {
  await page.goto(URL);

  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Thungan"); // sai

  await page.click("button[type='submit']");

  await expect(
    page.locator("text=Email hoặc mật khẩu không đúng!"),
  ).toBeVisible();
});
