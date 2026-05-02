import { test } from "../../src/hooks/globalHooks"; // 👈 QUAN TRỌNG
import { expect } from "@playwright/test";

const URL = "http://localhost:5001/auth";

// =====================================================
// ❌ FAIL 1 - Selector sai
// =====================================================
test("Login_fail_001 - Sai selector", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "locator_error",
  });

  await page.goto(URL);

  await page.fill("#email-fake", "test@gmail.com"); // ❌ sai selector
  await page.fill("#password-fake", "123456");

  await page.click("#btn-login-fake"); // ❌ sai luôn
});

// =====================================================
// ❌ FAIL 2 - Timeout (element không tồn tại)
// =====================================================
test("Login_fail_002 - Timeout element", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "timeout_error",
  });

  await page.goto(URL);

  await page.waitForSelector(".khong-ton-tai", { timeout: 3000 }); // ❌
});

// =====================================================
// ❌ FAIL 3 - Assertion sai URL
// =====================================================
test("Login_fail_003 - Sai điều hướng", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);

  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Thungandn04@");

  await page.click("button[type='submit']");

  // ❌ cố tình sai
  await expect(page).toHaveURL("http://localhost:5001/admin");
});

// =====================================================
// ❌ FAIL 4 - Assertion sai message
// =====================================================
test("Login_fail_004 - Sai message validate", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);

  await page.fill("input[name='email']", "");
  await page.fill("input[name='password']", "123456");

  await page.click("button[type='submit']");

  await expect(page.locator("text=Email sai rồi")).toBeVisible();
});

// =====================================================
// ❌ FAIL 16 - Selector error: Element không tồn tại
// =====================================================
test("Login_fail_016 - Selector sai - element không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  // ❌ cố tình sai selector
  const fakeInput = page.locator("#non-existent-input");

  await fakeInput.fill("test@gmail.com");
});

// =====================================================
// ❌ FAIL 17 - Selector error: Click element không tìm thấy
// =====================================================
test("Login_fail_017 - Selector sai - click element không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  // ❌ cố tình sai selector button
  const fakeBtn = page.locator("#fake-submit-btn");

  await fakeBtn.click();
});

// =====================================================
// ❌ FAIL 18 - State error: Button disabled nhưng cố click
// =====================================================
test("Login_fail_018 - State error - button disabled", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const submitBtn = page.locator("button[type='submit']");

  // giả lập disable button
  await page.evaluate(() => {
    const btn = document.querySelector("button[type='submit']");
    if (btn) btn.setAttribute("disabled", "true");
  });

  // ❌ cố tình click button disabled
  await submitBtn.click();
});

// =====================================================
// ❌ FAIL 19 - State error: Input readonly nhưng cố fill
// =====================================================
test("Login_fail_019 - State error - input readonly", async ({ page }) => {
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
  await emailInput.fill("test@gmail.com");
});

// =====================================================
// ❌ FAIL 20 - State error: Element hidden nhưng expect visible
// =====================================================
test("Login_fail_020 - State error - element hidden", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const submitBtn = page.locator("button[type='submit']");

  // giả lập hidden
  await page.evaluate(() => {
    const btn = document.querySelector("button[type='submit']");
    if (btn) (btn as HTMLElement).style.display = "none";
  });

  // ❌ expect visible nhưng đã hidden
  await expect(submitBtn).toBeVisible();
});

// =====================================================
// ❌ FAIL 5 - Logic sai (so sánh sai)
// =====================================================
test("Login_fail_005 - Sai logic", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "logic_error",
  });

  await page.goto(URL);

  await page.fill("input[name='email']", "thungandn04@gmail.com");
  await page.fill("input[name='password']", "Thungandn04@");

  await page.click("button[type='submit']");

  const isLoggedIn = true;

  // ❌ logic sai
  expect(isLoggedIn).toBe(false);
});

// =====================================================
// ❌ FAIL 6 - Element bị disable nhưng vẫn click
// =====================================================
test("Login_fail_006 - Click khi button disable", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "element_not_clickable",
  });

  await page.goto(URL);

  const btn = page.locator("button[type='submit']");

  // giả lập disable
  await page.evaluate(() => {
    const b = document.querySelector("button[type='submit']");
    if (b) b.setAttribute("disabled", "true");
  });

  await btn.click(); // ❌ sẽ fail
});

// =====================================================
// ❌ FAIL 7 - Element tồn tại nhưng bị ẩn (visibility error)
// =====================================================
test("Login_fail_007 - Element bị ẩn (visibility)", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "visibility_error",
  });

  await page.goto(URL);

  // giả lập ẩn element
  await page.evaluate(() => {
    const el = document.querySelector("button[type='submit']");
    if (el) (el as HTMLElement).style.display = "none";
  });

  await expect(page.locator("button[type='submit']")).toBeVisible();
});

// =====================================================
// ❌ FAIL 8 - Input validation format sai
// =====================================================
test("Login_fail_008 - Email format không hợp lệ", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "validation_error",
  });

  await page.goto(URL);

  await page.fill("input[name='email']", "invalid-email-format");
  await page.fill("input[name='password']", "123456");

  await page.click("button[type='submit']");

  // kiểm tra error message
  await expect(page.locator(".error-message")).toContainText(
    "Email không hợp lệ",
  );
});

// =====================================================
// ❌ FAIL 9 - Navigation timeout
// =====================================================
test("Login_fail_009 - Navigation timeout", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "navigation_timeout_error",
  });

  // đợi page navigate nhưng server chậm
  await page.goto(URL, { waitUntil: "networkidle", timeout: 2000 });
});

// =====================================================
// ❌ FAIL 10 - Stale element (element bị xóa khỏi DOM)
// =====================================================
test("Login_fail_010 - Stale element reference", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "stale_element_error",
  });

  await page.goto(URL);

  const emailInput = page.locator("input[name='email']");

  // xóa element khỏi DOM
  await page.evaluate(() => {
    const el = document.querySelector("input[name='email']");
    if (el) el.remove();
  });

  // cố gắng interact với element đã xóa
  await emailInput.fill("test@gmail.com");
});

// =====================================================
// ❌ FAIL 11 - Attribute value mismatch
// =====================================================
test("Login_fail_011 - Sai attribute value", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);

  const emailInput = page.locator("input[name='email']");

  // kiểm tra sai placeholder
  await expect(emailInput).toHaveAttribute("placeholder", "Nhập tên đăng nhập");
});

// =====================================================
// ❌ FAIL 12 - Count mismatch
// =====================================================
test("Login_fail_012 - Số lượng element không khớp", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);

  const inputs = page.locator("input");

  // kiểm tra số input sai
  await expect(inputs).toHaveCount(10); // thực tế chỉ có 2-3
});

// =====================================================
// ❌ FAIL 13 - Text content không khớp
// =====================================================
test("Login_fail_013 - Text content mismatch", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "assertion_error",
  });

  await page.goto(URL);

  const title = page.locator("h1");

  // kiểm tra text sai
  await expect(title).toContainText("Register Page");
});

// =====================================================
// ❌ FAIL 14 - Timeout while waiting for navigation
// =====================================================
test("Login_fail_014 - Timeout chờ URL thay đổi", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "navigation_timeout_error",
  });

  await page.goto(URL);

  await page.fill("input[name='email']", "wrong@gmail.com");
  await page.fill("input[name='password']", "wrong123");

  await page.click("button[type='submit']");

  // đợi navigation đến dashboard nhưng không xảy ra
  await page.waitForURL("**/dashboard", { timeout: 2000 });
});

// =====================================================
// ❌ FAIL 15 - Element enabled/disabled state error
// =====================================================
test("Login_fail_015 - Element state không đúng", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const submitBtn = page.locator("button[type='submit']");

  // kiểm tra button bị enable khi phải disable
  await expect(submitBtn).toBeDisabled();
});
