import { test } from "../../src/hooks/globalHooks";
import { expect } from "@playwright/test";

const URL = "http://localhost:5001/auth";

// =====================================================
// ❌ REGISTER 001 - Đăng ký thành công (để contrast dataset)
// =====================================================
test("Register_fail_001 - Đăng ký thành công", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "success_case",
  });

  await page.goto(URL);

  await page.getByRole("button", { name: "Đăng kí" }).click();

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", `test${Date.now()}@gmail.com`);
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  await page.click("button[type='submit']");

  await expect(page.locator(".alert-success")).toHaveText(
    "Đăng kí tài khoản thành công!",
  );
});

// =====================================================
// ❌ REGISTER 002 - Bỏ trống field
// =====================================================
test("Register_fail_002 - Bỏ trống field", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "validation_error",
  });

  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();

  await page.click("button[type='submit']");

  await expect(page.getByText("Tên người dùng là bắt buộc")).toBeVisible();
  await expect(page.getByText("Email là bắt buộc")).toBeVisible();
  await expect(page.getByText("Mật khẩu là bắt buộc")).toBeVisible();
});

// =====================================================
// ❌ REGISTER 003 - Username quá ngắn
// =====================================================
test("Register_fail_003 - Username quá ngắn", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "length_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "ab");
  await page.fill("input[name='email']", "test@gmail.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  await page.click("button[type='submit']");

  await expect(
    page.getByText("Tên người dùng phải có ít nhất 3 kí tự"),
  ).toBeVisible();
});

// =====================================================
// ❌ REGISTER 004 - Username sai format
// =====================================================
test("Register_fail_004 - Username sai format", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "format_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "test12@");
  await page.fill("input[name='email']", "test@gmail.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  await page.click("button[type='submit']");

  await expect(
    page.getByText("Tên người dùng chỉ được chứa chữ cái và khoảng trắng"),
  ).toBeVisible();
});

// =====================================================
// ❌ REGISTER 005 - Email sai format
// =====================================================
test("Register_fail_005 - Email sai format", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "format_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "test@gmail"); // ❌ sai
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  await page.click("button[type='submit']");

  await expect(page.getByText("Email không đúng định dạng")).toBeVisible();
});

// =====================================================
// ❌ REGISTER 006 - Email đã tồn tại
// =====================================================
test("Register_fail_006 - Email duplicate", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "duplicate_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  await page.click("button[type='submit']");

  await expect(page.getByText("Email này đã được đăng kí")).toBeVisible();
});

// =====================================================
// ❌ REGISTER 007 - Password yếu
// =====================================================
test("Register_fail_007 - Password yếu", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "strength_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "test@gmail.com");
  await page.fill("input[name='password']", "12345");
  await page.fill("input[name='confirmPassword']", "12345");

  await page.click("button[type='submit']");

  await expect(
    page.getByText("Mật khẩu phải có ít nhất 6 kí tự"),
  ).toBeVisible();
});

// =====================================================
// ❌ REGISTER 008 - Password không khớp
// =====================================================
test("Register_fail_008 - Password mismatch", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "mismatch_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "test@gmail.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Wrong123@");

  await page.click("button[type='submit']");

  await expect(
    page.getByText("Xác nhận mật khẩu không khớp với mật khẩu!"),
  ).toBeVisible();
});

// =====================================================
// ❌ REGISTER 009 - Form submission timeout
// =====================================================
test("Register_fail_009 - Form submission timeout", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "submission_timeout",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", `slow${Date.now()}@gmail.com`);
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  // server timeout on submit
  await page.click("button[type='submit']");

  // đợi response timeout
  await page.waitForLoadState("networkidle", { timeout: 2000 });
});

// =====================================================
// ❌ REGISTER 010 - Input placeholder không khớp
// =====================================================
test("Register_fail_010 - Input placeholder mismatch", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();

  const userNameInput = page.locator("input[name='userName']");

  // kiểm tra placeholder sai
  await expect(userNameInput).toHaveAttribute(
    "placeholder",
    "Nhập số điện thoại",
  );
});

// =====================================================
// ❌ REGISTER 011 - State error: Form disabled after submit
// =====================================================
test("Register_fail_011 - State error - form disabled after submit", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "test@example.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  const submitBtn = page.getByRole("button", { name: "Đăng kí" });
  await submitBtn.click();

  // giả lập form disabled
  await page.evaluate(() => {
    const form = document.querySelector("form");
    if (form) form.setAttribute("disabled", "true");
  });

  // ❌ cố tình submit lại form đã disabled
  await submitBtn.click();
});

// =====================================================
// ❌ REGISTER 012 - State error: Email field readonly
// =====================================================
test("Register_fail_012 - State error - email readonly", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const emailInput = page.locator("input[name='email']");

  // giả lập readonly
  await page.evaluate(() => {
    const input = document.querySelector("input[name='email']");
    if (input) input.setAttribute("readonly", "true");
  });

  // ❌ cố tình fill input readonly
  await emailInput.fill("test@example.com");
});

// =====================================================
// ❌ REGISTER 013 - State error: Password field hidden
// =====================================================
test("Register_fail_013 - State error - password hidden", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const passwordInput = page.locator("input[name='password']");

  // giả lập hidden
  await page.evaluate(() => {
    const input = document.querySelector("input[name='password']");
    if (input) (input as HTMLElement).style.visibility = "hidden";
  });

  // ❌ expect visible nhưng đã hidden
  await expect(passwordInput).toBeVisible();
});

// =====================================================
// ❌ REGISTER 011 - Input required attribute
// =====================================================
test("Register_fail_011 - Input required attribute missing", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "attribute_error",
  });

  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();

  const emailInput = page.locator("input[name='email']");

  // kiểm tra required attribute
  await expect(emailInput).not.toHaveAttribute("required");
});

// =====================================================
// ❌ REGISTER 012 - Checkbox not checked
// =====================================================
test("Register_fail_012 - Terms checkbox not checked", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "checkbox_error",
  });

  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();

  await page.fill("input[name='userName']", "Nguyen Van A");
  await page.fill("input[name='email']", "test@gmail.com");
  await page.fill("input[name='password']", "Test123@");
  await page.fill("input[name='confirmPassword']", "Test123@");

  // không check terms
  await page.click("button[type='submit']");

  await expect(page.getByText("Bạn phải chấp nhận điều khoản")).toBeVisible();
});

// =====================================================
// ❌ REGISTER 013 - Select dropdown value error
// =====================================================
test("Register_fail_013 - Select option mismatch", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "select_error",
  });

  await page.goto(URL);
  await page.getByRole("button", { name: "Đăng kí" }).click();

  const countrySelect = page.locator("select[name='country']");

  // kiểm tra value sai
  await expect(countrySelect).toHaveValue("US");
});
