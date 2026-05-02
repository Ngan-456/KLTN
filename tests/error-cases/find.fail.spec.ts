import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const URL = "http://localhost:5001/";

// =====================================================
// ❌ FIND 001 - Selector sai (locator error)
// =====================================================
test("Find_fail_001 - Sai selector search input", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "locator_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search-fake']", "Bánh kem"); // ❌ sai selector

  await page.waitForTimeout(1000);
});

// =====================================================
// ❌ FIND 002 - Không tìm thấy sản phẩm (logic fail)
// =====================================================
test("Find_fail_002 - Không tìm thấy sản phẩm", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "not_found_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "asdasdasd123"); // ❌ keyword rác

  // ❌ cố tình expect sai
  await expect(page.getByText("Không tìm thấy sản phẩm")).toBeHidden(); // sai expectation → tạo error dataset
});

// =====================================================
// ❌ FIND 003 - Bỏ trống search nhưng vẫn expect result
// =====================================================
test("Find_fail_003 - Empty search logic sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "empty_input_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "");

  const productNames = page.locator(".card h5");

  // ❌ sai logic: kỳ vọng có sản phẩm dù input rỗng
  await expect(productNames.first()).toContainText("Bánh kem");
});

// =====================================================
// ❌ FIND 004 - Input vượt giới hạn (UI validation fail)
// =====================================================
test("Find_fail_004 - Input vượt 30 ký tự", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "length_error",
  });

  await page.goto(URL);

  const input = page.locator("input[type='search']");

  const longKeyword = "a".repeat(50); // ❌ vượt giới hạn

  await input.fill(longKeyword);

  const value = await input.inputValue();

  // ❌ cố tình fail logic
  expect(value.length).toBeLessThan(30);
});

// =====================================================
// ❌ FIND 005 - Filter dropdown mismatch
// =====================================================
test("Find_fail_005 - Filter category sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "filter_error",
  });

  await page.goto(URL);

  const categorySelect = page.locator("select[name='category']");

  await categorySelect.selectOption("bakery");

  const products = page.locator(".card");

  // ❌ cố tình expect nhất category khác
  const firstProductCategory = await products
    .first()
    .getAttribute("data-category");
  expect(firstProductCategory).toBe("beverage");
});

// =====================================================
// ❌ FIND 006 - Sort order logic sai
// =====================================================
test("Find_fail_006 - Sort price ascending sai", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "sort_error",
  });

  await page.goto(URL);

  await page.selectOption("select[name='sort']", "price-asc");

  await page.waitForLoadState("networkidle");

  const prices: number[] = [];
  const priceElements = page.locator(".product-price");

  const count = await priceElements.count();
  for (let i = 0; i < count; i++) {
    const text = await priceElements.nth(i).textContent();
    prices.push(parseFloat(text?.replace(/[^0-9.]/g, "") || "0"));
  }

  // ❌ cố tình check descending khi là ascending
  for (let i = 0; i < prices.length - 1; i++) {
    expect(prices[i]).toBeGreaterThan(prices[i + 1]);
  }
});

// =====================================================
// ❌ FIND 007 - Search result timeout
// =====================================================
test("Find_fail_007 - Search result timeout", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "search_timeout",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "bánh");

  // đợi result nhưng server chậm
  await expect(page.locator(".card")).toBeVisible({ timeout: 1000 });
});

// =====================================================
// ❌ FIND 008 - Pagination button disabled
// =====================================================
test("Find_fail_008 - Pagination next disabled", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "pagination_error",
  });

  await page.goto(URL);

  const nextBtn = page.locator("button[name='nextPage']");

  // ❌ cố tình expect enabled khi disabled
  await expect(nextBtn).toBeEnabled();
});

// =====================================================
// ❌ FIND 009 - Search with special characters
// =====================================================
test("Find_fail_009 - Search with invalid characters", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "input_validation_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "<script>alert('xss')</script>");

  await page.waitForTimeout(500);

  // ❌ expect sai format output
  await expect(page.locator(".search-result")).toContainText("<script>");
});

// =====================================================
// ❌ FIND 010 - Selector error: Search button không tồn tại
// =====================================================
test("Find_fail_010 - Selector error - search button không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "bánh");

  // ❌ sai selector button
  const fakeSearchBtn = page.locator("#fake-search-btn");

  await fakeSearchBtn.click();
});

// =====================================================
// ❌ FIND 011 - Selector error: Filter checkbox không tìm thấy
// =====================================================
test("Find_fail_011 - Selector error - filter checkbox không tồn tại", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "selector_error",
  });

  await page.goto(URL);

  // ❌ sai selector filter
  const fakeFilter = page.locator("#fake-vegetarian-filter");

  await fakeFilter.check();
});

// =====================================================
// ❌ FIND 012 - State error: Search input disabled
// =====================================================
test("Find_fail_012 - State error - search input disabled", async ({
  page,
}) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const searchInput = page.locator("input[type='search']");

  // giả lập disabled
  await page.evaluate(() => {
    const input = document.querySelector("input[type='search']");
    if (input) input.setAttribute("disabled", "true");
  });

  // ❌ cố tình fill input disabled
  await searchInput.fill("bánh");
});

// =====================================================
// ❌ FIND 013 - State error: Sort select hidden
// =====================================================
test("Find_fail_013 - State error - sort select hidden", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "state_error",
  });

  await page.goto(URL);

  const sortSelect = page.locator("select[name='sort']");

  // giả lập hidden
  await page.evaluate(() => {
    const select = document.querySelector("select[name='sort']");
    if (select) (select as HTMLElement).style.display = "none";
  });

  // ❌ expect visible nhưng đã hidden
  await expect(sortSelect).toBeVisible();
});

// =====================================================
// ❌ FIND 005 - Trim logic sai kỳ vọng
// =====================================================
test("Find_fail_005 - Trim whitespace sai expectation", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "format_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "   donut   ");

  const productNames = page.locator(".card h5");

  // ❌ cố tình sai expectation để sinh error dataset
  await expect(productNames.first()).toHaveText("   donut   ");
});

// =====================================================
// ❌ FIND 006 - Click khi UI chưa render (timeout error)
// =====================================================
test("Find_fail_006 - Click khi chưa render kết quả", async ({ page }) => {
  test.info().annotations.push({
    type: "error_type",
    description: "timeout_error",
  });

  await page.goto(URL);

  await page.fill("input[type='search']", "Bánh");

  const product = page.locator(".card h5");

  // ❌ cố tình click trước khi render xong
  await product.first().click({ timeout: 1 }); // ép fail timeout
});
