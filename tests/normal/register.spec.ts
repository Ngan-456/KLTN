import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const URL = "http://localhost:5001/auth"; // 🔥 đổi lại link của bạn

// helper cho gọn
async function register(
  page: Page,
  name: string,
  email: string,
  password: string,
  confirm: string,
) {
  await page.goto(URL);
  await page
    .getByRole("button", { name: "Đăng kí" })
    .click()
    .catch(() => {});
  await page.fill("input[name='userName']", name);
  await page.fill("input[name='email']", email);
  await page.fill("input[name='password']", password);
  await page.fill("input[name='confirmPassword']", confirm);
  await page.click("button[type='submit']");
}

// ===== Register_001 =====
test("Register_001 - Đăng ký thành công", async ({ page }) => {
  await register(
    page,
    "Nguyen Van A",
    `test${Date.now()}@gmail.com`,
    "Test123@",
    "Test123@",
  );

  const alertLocator = page.locator(".alert-success");
  await expect(alertLocator).toHaveText("Đăng kí tài khoản thành công!");

  await expect(page).toHaveURL("http://localhost:5001/");
});

// ===== Register_002 =====
test("Register_002 - Bỏ trống field bắt buộc", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();
  await page.click("button[type='submit']");

  await expect(page.getByText("Tên người dùng là bắt buộc!!")).toBeVisible();
  await expect(page.getByText("Email là bắt buộc")).toBeVisible();
  await expect(page.getByText("Mật khẩu là bắt buộc")).toBeVisible();
});

// ===== Register_003 =====
test("Register_003 - Sai độ dài username", async ({ page }) => {
  await register(page, "ab", "test@gmail.com", "Test123@", "Test123@");

  await expect(
    page.getByText("Tên người dùng phải có ít nhất 3 kí tự"),
  ).toBeVisible();
});

// ===== Register_003 (case > 50) =====
test("Register_003 - Username quá dài", async ({ page }) => {
  const longName = "a".repeat(51);

  await register(page, longName, "test@gmail.com", "Test123@", "Test123@");

  await expect(
    page.getByText("Tên người dùng không được vượt quá 50 kí tự"),
  ).toBeVisible();
});

// ===== Register_004 =====
test("Register_004 - Username sai format", async ({ page }) => {
  await register(page, "test12@", "test@gmail.com", "Test123@", "Test123@");

  await expect(
    page.getByText("Tên người dùng chỉ được chứa chữ cái và khoảng trắng"),
  ).toBeVisible();
});

// ===== Register_005 =====
test("Register_005 - Email sai format", async ({ page }) => {
  await register(page, "Nguyen Van A", "test@gmail", "Test123@", "Test123@");

  await expect(page.getByText("Email không đúng định dạng")).toBeVisible();
});

// ===== Register_006 =====
test("Register_006 - Email đã tồn tại", async ({ page }) => {
  await register(
    page,
    "Nguyen Van A",
    "thungandn04@gmail.com",
    "Test123@",
    "Test123@",
  );

  await expect(page.getByText("Email này đã được đăng kí")).toBeVisible();
});

// ===== Register_007 =====
test("Register_007 - Password quá ngắn", async ({ page }) => {
  await register(page, "Nguyen Van A", "test@gmail.com", "12345", "12345");

  await expect(
    page.getByText("Mật khẩu phải có ít nhất 6 kí tự"),
  ).toBeVisible();
});

// ===== Register_007 (case > 32) =====
test("Register_007 - Password quá dài", async ({ page }) => {
  const longPass = "a".repeat(33);

  await register(page, "Nguyen Van A", "test@gmail.com", longPass, longPass);

  await expect(
    page.getByText("Mật khẩu không được vượt quá 32 kí tự"),
  ).toBeVisible();
});

// ===== Register_008 =====
test("Register_008 - Password sai format", async ({ page }) => {
  await register(
    page,
    "Nguyen Van A",
    "test@gmail.com",
    "thungandn04",
    "thungandn04",
  );

  await expect(
    page.getByText(
      "Mật khẩu phải có ít nhất 1 chữ hoa, 1 số và 1 kí tự đặc biệt",
    ),
  ).toBeVisible();
});

// ===== Register_009 =====
test("Register_009 - Confirm password không khớp", async ({ page }) => {
  await register(
    page,
    "Nguyen Van A",
    "test@gmail.com",
    "Test123@",
    "Test999@",
  );

  await expect(
    page.getByText("Xác nhận mật khẩu không khớp với mật khẩu!"),
  ).toBeVisible();
});
