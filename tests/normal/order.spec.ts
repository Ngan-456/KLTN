import { test } from "../../src/hooks/globalHooks";
import { expect, Page } from "@playwright/test";

const HOME_URL = "http://localhost:5001/";
const AUTH_URL = "http://localhost:5001/auth";

// ===== ACCOUNT =====
const ACCOUNTS = {
  main: {
    email: "thungandn04@gmail.com",
    password: "Thungandn04@",
  },
  test: {
    email: "test@gmail.com",
    password: "Thungandn04@",
  },
};

// ===== HELPER =====
async function login(page: Page, email: string, password: string) {
  await page.goto(AUTH_URL);

  await page.fill("input[name='email']", email);
  await page.fill("input[name='password']", password);

  await page.click("button[type='submit']");
  await expect(page).toHaveURL(/\/$/);
}

async function goHome(page: Page) {
  await page.goto(HOME_URL);
}

async function openOrder(page: Page) {
  const buyBtn = page.locator("[data-testid^='buy-now']").first();
  await expect(buyBtn).toBeVisible();
  await buyBtn.click();
}

async function fillForm(
  page: Page,
  name: string,
  phone: string,
  address: string,
) {
  await page.fill("input[name='fullName']", name);
  await page.fill("input[name='phone']", phone);
  await page.fill("input[name='address']", address);
}
async function submitOrder(page: Page) {
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
}

// =====================================================
// ===== Order_001 (ACCOUNT MAIN - có lưu info) =====
test("Order_001 - Đặt hàng lưu info", async ({ page }) => {
  await login(page, ACCOUNTS.main.email, ACCOUNTS.main.password);
  await goHome(page);
  await openOrder(page);

  const name = "Nguyen Van A";
  const phone = "0901234567";
  const address = "Da Nang";

  await fillForm(page, name, phone, address);

  let dialogCount = 0;

  page.on("dialog", async (dialog) => {
    dialogCount++;

    if (dialogCount === 1) {
      await dialog.accept(); // lưu info
    } else {
      await dialog.accept(); // thành công
    }
  });

  await submitOrder(page);

  await expect(page).toHaveURL(/user-order/);

  await expect(page.locator("text=Đang chờ xác nhận").first()).toBeVisible();

  // 🔥 VERIFY LƯU THÔNG TIN
  await goHome(page);
  await openOrder(page);

  // 👉 chờ form load
  await expect(page.locator("input[name='fullName']")).toBeVisible();

  // 👉 verify autofill
  await expect(page.locator("input[name='fullName']")).toHaveValue(name);
  await expect(page.locator("input[name='phone']")).toHaveValue(phone);
  await expect(page.locator("input[name='address']")).toHaveValue(address);
});

// =====================================================
// ===== Order_002 (ACCOUNT TEST - KHÔNG lưu info) =====
test("Order_002 - Không lưu info", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  const name = "Nguyen Van B";
  const phone = "0909999999";
  const address = "Da Nang";

  // 👉 clear nếu bị autofill từ trước
  await page.fill("input[name='fullName']", "");
  await page.fill("input[name='phone']", "");
  await page.fill("input[name='address']", "");

  await fillForm(page, name, phone, address);

  let dialogCount = 0;

  page.on("dialog", async (dialog) => {
    dialogCount++;

    if (dialogCount === 1) {
      await dialog.dismiss(); // ❌ KHÔNG lưu
    } else {
      await dialog.accept(); // thành công
    }
  });

  await submitOrder(page);

  await expect(page).toHaveURL(/user-order/);

  // 🔥 VERIFY KHÔNG LƯU
  await goHome(page);
  await openOrder(page);

  // 👉 chờ form load
  await expect(page.locator("input[name='fullName']")).toBeVisible();

  // 👉 phải KHÔNG có dữ liệu cũ
  await expect(page.locator("input[name='fullName']")).toHaveValue("");
  await expect(page.locator("input[name='phone']")).toHaveValue("");
  await expect(page.locator("input[name='address']")).toHaveValue("");
});

// =====================================================
// ===== Order_003 =====
test("Order_003 - Trống tên", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "", "0901234567", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  await expect(page.getByText("Họ tên là bắt buộc")).toBeVisible();
});

// =====================================================
// ===== Order_004 =====
test("Order_004 - Sai độ dài tên", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Abc", "0901234567", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
  await expect(
    page.locator("text=Họ tên phải có ít nhất 5 kí tự"),
  ).toBeVisible();

  await fillForm(page, "A".repeat(51), "0901234567", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
  await expect(
    page.locator("text=Họ tên không được vượt quá 50 kí tự"),
  ).toBeVisible();
});

// =====================================================
// ===== Order_005 =====
test("Order_005 - Sai format tên", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Ngân 123", "0901234567", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  await expect(
    page.locator("text=Họ tên chỉ được chứa chữ cái và khoảng trắng"),
  ).toBeVisible();
});

// =====================================================
// ===== Order_006 =====
test("Order_006 - Trống địa chỉ", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Nguyen Van A", "0901234567", "");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  await expect(page.getByText("Địa chỉ là bắt buộc")).toBeVisible();
});

// =====================================================
// ===== Order_007 =====
test("Order_007 - Sai độ dài địa chỉ", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Nguyen Van A", "0901234567", "abc");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
  await expect(
    page.locator("text=Địa chỉ phải có ít nhất 5 kí tự"),
  ).toBeVisible();

  await fillForm(page, "Nguyen Van A", "0901234567", "A".repeat(101));
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
  await expect(
    page.locator("text=Địa chỉ không được vượt quá 100 kí tự"),
  ).toBeVisible();
});

// =====================================================
// ===== Order_008 =====
test("Order_008 - Trống SĐT", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Nguyen Van A", "", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();
  await expect(page.locator("text=Số điện thoại là bắt buộc")).toBeVisible();
});

// =====================================================
// ===== Order_009 =====
test("Order_009 - Sai format SĐT", async ({ page }) => {
  await login(page, ACCOUNTS.test.email, ACCOUNTS.test.password);
  await goHome(page);
  await openOrder(page);

  await fillForm(page, "Nguyen Van A", "1234", "Da Nang");
  await page.getByRole("button", { name: "Xác nhận đặt hàng" }).click();

  await expect(page.locator("text=Số điện thoại không hợp lệ")).toBeVisible();
});

// =====================================================
// ===== Order_010 =====
test("Order_010 - Chưa đăng nhập", async ({ page }) => {
  await page.goto(HOME_URL);

  const buyBtn = page.locator("[data-testid^='buy-now']").first();

  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toBe("Vui lòng đăng nhập để mua hàng.");
    await dialog.accept();
  });

  await buyBtn.click();
});
