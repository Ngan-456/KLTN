import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const URL = "http://localhost:5001/";

// =====================================================
// ❌ CART 001 - Selector sai (locator error)
// =====================================================
test("Cart_fail_001 - Sai selector add to cart", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "locator_error",
  });

  await page.goto(URL);

  const product = page.locator(".card").first();

  // ❌ sai selector cố tình
  const addBtn = product.locator("[data-testid='add-to-cart-fake']");

  await addBtn.click(); // → crash
});

// =====================================================
// ❌ CART 002 - Click khi chưa login (auth logic fail)
// =====================================================
test("Cart_fail_002 - Add to cart khi chưa login", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "auth_error",
  });

  await page.goto(URL);

  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await addBtn.click();

  // ❌ cố tình expect sai trạng thái
  await expect(page).toHaveURL("http://localhost:5001/cart");
});

// =====================================================
// ❌ CART 003 - Stock overflow logic sai (force fail)
// =====================================================
test("Cart_fail_003 - Vượt tồn kho", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "stock_error",
  });

  await page.goto(URL);

  const product = page.locator(".card").first();
  const plusBtn = product.locator("[data-testid^='btn-plus']");

  let clicks = 0;

  while (clicks < 50) {
    if (await plusBtn.isEnabled()) {
      await plusBtn.click();
      clicks++;
    } else {
      break;
    }
  }

  // ❌ cố tình sai expectation
  await expect(plusBtn).toBeEnabled();
});

// =====================================================
// ❌ CART 004 - Cart badge mismatch (state sync error)
// =====================================================
test("Cart_fail_004 - Badge sync sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const cartBadge = page.locator(".cart-badge");

  const before = Number((await cartBadge.textContent()) || "0");

  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await addBtn.click();

  const after = Number((await cartBadge.textContent()) || "0");

  // ❌ cố tình sai logic
  expect(after).toBe(before); // phải tăng nhưng cố tình sai
});

// =====================================================
// ❌ CART 005 - UI element chưa render (timeout error)
// =====================================================
test("Cart_fail_005 - Cart badge chưa render", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "timeout_error",
  });

  await page.goto(URL);

  const cartBadge = page.locator(".cart-badge");

  // ❌ ép fail timeout
  await expect(cartBadge).toHaveText("1", { timeout: 1 });
});

// =====================================================
// ❌ CART 006 - Product disabled nhưng vẫn click (UI state error)
// =====================================================
test("Cart_fail_006 - Click khi product disabled", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "element_not_clickable",
  });

  await page.goto(URL);

  const product = page.locator(".card").filter({ hasText: "Hết hàng" });

  const addBtn = product.locator("[data-testid^='add-to-cart']");

  // ❌ cố tình click dù disabled
  await addBtn.click();
});

// =====================================================
// ❌ CART 007 - Wrong product selection (semantic error)
// =====================================================
test("Cart_fail_007 - Chọn sai sản phẩm", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selection_error",
  });

  await page.goto(URL);

  // ❌ chọn sai sản phẩm nhưng expectation lại đúng product khác
  const product = page.locator(".card").filter({ hasText: "Bánh mì phô mai" });

  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await addBtn.click();

  // ❌ sai expectation
  await expect(page.locator(".cart-item")).toContainText("Pizza");
});

// =====================================================
// ❌ CART 008 - Quantity input invalid value
// =====================================================
test("Cart_fail_008 - Nhập quantity không hợp lệ", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "input_error",
  });

  await page.goto(URL);

  const quantityInput = page.locator("input[name='quantity']").first();

  await quantityInput.clear();
  await quantityInput.fill("-5"); // ❌ số âm

  await page.click("button[type='submit']");

  await expect(page.locator(".error-message")).toContainText(
    "Số lượng phải > 0",
  );
});

// =====================================================
// ❌ CART 009 - Discount code invalid
// =====================================================
test("Cart_fail_009 - Mã discount không hợp lệ", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "validation_error",
  });

  await page.goto(URL);

  const discountInput = page.locator("input[name='discountCode']");

  await discountInput.fill("INVALID-CODE-123");

  await page.click("button[name='applyDiscount']");

  await expect(page.locator(".alert-danger")).toContainText(
    "Mã giảm giá không tồn tại",
  );
});

// =====================================================
// ❌ CART 013 - Selector error: Add to cart button không tồn tại
// =====================================================
test("Cart_fail_013 - Selector error - add to cart button không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  // ❌ sai selector cố tình
  const fakeAddBtn = page.locator("[data-testid='add-to-cart-fake-999']");

  await fakeAddBtn.click();
});

// =====================================================
// ❌ CART 014 - Selector error: Remove item button không tìm thấy
// =====================================================
test("Cart_fail_014 - Selector error - remove button không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  // giả lập có item trong cart
  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");
  await addBtn.click();

  // ❌ sai selector remove button
  const fakeRemoveBtn = page.locator(".cart-item .fake-remove-btn");

  await fakeRemoveBtn.click();
});

// =====================================================
// ❌ CART 015 - State error: Product out of stock nhưng cố add
// =====================================================
test("Cart_fail_015 - State error - product hết hàng", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  // chọn product hết hàng
  const outOfStockProduct = page
    .locator(".card")
    .filter({ hasText: "hết hàng" });

  const addBtn = outOfStockProduct.locator("[data-testid^='add-to-cart']");

  // ❌ cố tình click dù hết hàng
  await addBtn.click();
});

// =====================================================
// ❌ CART 016 - State error: Quantity input disabled
// =====================================================
test("Cart_fail_016 - State error - quantity input disabled", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const quantityInput = page.locator("input[name='quantity']").first();

  // giả lập disabled
  await page.evaluate(() => {
    const input = document.querySelector("input[name='quantity']");
    if (input) input.setAttribute("disabled", "true");
  });

  // ❌ cố tình fill input disabled
  await quantityInput.fill("5");
});

// =====================================================
// ❌ CART 017 - State error: Checkout button hidden
// =====================================================
test("Cart_fail_017 - State error - checkout button hidden", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  // add item to cart
  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");
  await addBtn.click();

  const checkoutBtn = page.locator("button:has-text('Thanh toán')");

  // giả lập hidden
  await page.evaluate(() => {
    const btn = document.querySelector("button:has-text('Thanh toán')");
    if (btn) (btn as HTMLElement).style.visibility = "hidden";
  });

  // ❌ expect visible nhưng đã hidden
  await expect(checkoutBtn).toBeVisible();
});

// =====================================================
// ❌ CART 010 - Remove item then check total
// =====================================================
test("Cart_fail_010 - Xóa item nhưng total sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "calculation_error",
  });

  await page.goto(URL);

  const product = page.locator(".card").first();
  const addBtn = product.locator("[data-testid^='add-to-cart']");

  await addBtn.click();

  const initialTotal = parseFloat(
    (await page.locator(".cart-total").textContent()) || "0",
  );

  const removeBtn = page.locator(".cart-item").first().locator(".remove-btn");
  await removeBtn.click();

  const finalTotal = parseFloat(
    (await page.locator(".cart-total").textContent()) || "0",
  );

  // ❌ total vẫn giống cũ sau khi xóa
  expect(finalTotal).toBe(initialTotal);
});

// =====================================================
// ❌ CART 011 - Checkout without items
// =====================================================
test("Cart_fail_011 - Checkout khi cart trống", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "business_logic_error",
  });

  await page.goto(URL + "cart");

  // ❌ không add item, cố tình checkout
  await page.click("button:has-text('Thanh toán')");

  // phải hiện error
  await expect(page.locator(".alert-warning")).toContainText("Giỏ hàng trống");
});

// =====================================================
// ❌ CART 012 - Price display format error
// =====================================================
test("Cart_fail_012 - Giá hiển thị sai format", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "formatting_error",
  });

  await page.goto(URL);

  const priceElement = page.locator(".product-price").first();

  // ❌ kiểm tra format sai
  const priceText = await priceElement.textContent();
  expect(priceText).toMatch(/^\$\d+\.\d{2}$/); // expect $ prefix nhưng có thể dùng đ
});
