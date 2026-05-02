import { test } from "../../src/hooks/globalHooks";
import { expect } from "@playwright/test";

const HOME_URL = "http://localhost:5001/";
const AUTH_URL = "http://localhost:5001/auth";

// =====================================================
// ❌ ORDER 001 - Selector sai (locator_error)
// =====================================================
test("Order_fail_001 - Sai selector button đặt hàng", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "locator_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid='buy-now-fake']").first();

  await buyBtn.click(); // ❌ crash
});

// =====================================================
// ❌ ORDER 002 - Chưa login nhưng vẫn đặt hàng (auth_error)
// =====================================================
test("Order_fail_002 - Đặt hàng khi chưa login", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "auth_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();

  await buyBtn.click();

  // ❌ sai expectation cố tình
  await expect(page).toHaveURL(/user-order/);
});

// =====================================================
// ❌ ORDER 003 - Empty form nhưng submit vẫn expect success
// =====================================================
test("Order_fail_003 - Submit form rỗng", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "validation_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ sai expectation
  await expect(page.locator("text=Đặt hàng thành công")).toBeVisible();
});

// =====================================================
// ❌ ORDER 004 - Name length logic error (boundary fail)
// =====================================================
test("Order_fail_004 - Sai validate độ dài tên", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "length_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='fullName']", "Ab");

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ cố tình sai expectation
  await expect(page.locator("text=Họ tên hợp lệ")).toBeVisible();
});

// =====================================================
// ❌ ORDER 005 - Phone format sai nhưng không catch
// =====================================================
test("Order_fail_005 - Sai format SĐT", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "format_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='phone']", "abcxyz");

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ sai expectation
  await expect(page.locator("text=SĐT hợp lệ")).toBeVisible();
});

// =====================================================
// ❌ ORDER 006 - Address overflow (boundary error)
// =====================================================
test("Order_fail_006 - Địa chỉ quá dài", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "length_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='address']", "A".repeat(200));

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ cố tình sai
  await expect(page.locator("text=Địa chỉ hợp lệ")).toBeVisible();
});

// =====================================================
// ❌ ORDER 007 - Dialog logic sai (UI interaction error)
// =====================================================
test("Order_fail_007 - Dialog xử lý sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "ui_dialog_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();

  page.once("dialog", async (dialog) => {
    // ❌ cố tình xử lý sai (reject thay vì accept)
    await dialog.dismiss();
  });

  await buyBtn.click();
});

// =====================================================
// ❌ ORDER 008 - State sync lỗi (cart/order mismatch)
// =====================================================
test("Order_fail_008 - Order state mismatch", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();

  await buyBtn.click();

  // ❌ giả lập sai state
  const orderStatus = "CART";

  expect(orderStatus).toBe("ORDER"); // fail
});

// =====================================================
// ❌ ORDER 009 - Delivery address validation
// =====================================================
test("Order_fail_009 - Địa chỉ giao hàng sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "validation_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='fullName']", "Nguyễn Văn A");
  await page.fill("input[name='phone']", "0123456789");
  await page.fill("input[name='address']", "");

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ cố tình sai
  await expect(page.locator(".error-message")).toContainText("Vui lòng chọn");
});

// =====================================================
// ❌ ORDER 010 - Payment method mismatch
// =====================================================
test("Order_fail_010 - Payment method error", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "payment_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  const paymentSelect = page.locator("select[name='paymentMethod']");

  // ❌ kiểm tra wrong payment method
  await expect(paymentSelect).toHaveValue("bitcoin");
});

// =====================================================
// ❌ ORDER 011 - Order confirmation message timeout
// =====================================================
test("Order_fail_011 - Order confirmation timeout", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "confirmation_timeout",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='fullName']", "Nguyễn Văn A");
  await page.fill("input[name='phone']", "0123456789");
  await page.fill("input[name='address']", "123 Main St");

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  // ❌ đợi confirmation message timeout
  await expect(page.locator(".success-message")).toBeVisible({ timeout: 1000 });
});

// =====================================================
// ❌ ORDER 012 - Order number format
// =====================================================
test("Order_fail_012 - Order number format error", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "format_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='fullName']", "Nguyễn Văn A");
  await page.fill("input[name='phone']", "0123456789");
  await page.fill("input[name='address']", "123 Main St");

  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  const orderNumber = await page.locator(".order-number").textContent();

  // ❌ kiểm tra format sai
  expect(orderNumber).toMatch(/^ORD-\d{6}$/);
});

// =====================================================
// ❌ ORDER 013 - Order total calculation error
// =====================================================
test("Order_fail_013 - Order total sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "calculation_error",
  });

  await page.goto(HOME_URL);

  const subtotal = await page.locator(".subtotal").textContent();
  const tax = await page.locator(".tax").textContent();
  const shipping = await page.locator(".shipping").textContent();
  const total = await page.locator(".total").textContent();

  const calculated =
    (parseFloat(subtotal || "0") +
      parseFloat(tax || "0") +
      parseFloat(shipping || "0")) *
    1.1; // ❌ nhân thêm 10%

  expect(parseFloat(total || "0")).toBe(calculated);
});

// =====================================================
// ❌ ORDER 014 - Selector error: Order form không tồn tại
// =====================================================
test("Order_fail_014 - Selector error - order form không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  // ❌ sai selector form
  const fakeForm = page.locator("#fake-order-form");

  await fakeForm.fill("test data");
});

// =====================================================
// ❌ ORDER 015 - Selector error: Payment options không tìm thấy
// =====================================================
test("Order_fail_015 - Selector error - payment options không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  // ❌ sai selector payment
  const fakePayment = page.locator("#fake-payment-option");

  await fakePayment.click();
});

// =====================================================
// ❌ ORDER 016 - State error: Submit button disabled
// =====================================================
test("Order_fail_016 - State error - submit button disabled", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  await page.fill("input[name='fullName']", "Nguyễn Văn A");
  await page.fill("input[name='phone']", "0123456789");
  await page.fill("input[name='address']", "123 Main St");

  const submitBtn = page.getByRole("button", { name: "Xác nhận đặt hàng" });

  // giả lập disabled
  await page.evaluate(() => {
    const btn = document.querySelector("button:has-text('Xác nhận đặt hàng')");
    if (btn) btn.setAttribute("disabled", "true");
  });

  // ❌ cố tình click button disabled
  await submitBtn.click();
});

// =====================================================
// ❌ ORDER 017 - State error: Address field readonly
// =====================================================
test("Order_fail_017 - State error - address field readonly", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await buyBtn.click();

  const addressInput = page.locator("input[name='address']");

  // giả lập readonly
  await page.evaluate(() => {
    const input = document.querySelector("input[name='address']");
    if (input) input.setAttribute("readonly", "true");
  });

  // ❌ cố tình fill input readonly
  await addressInput.fill("123 Main St");
});
