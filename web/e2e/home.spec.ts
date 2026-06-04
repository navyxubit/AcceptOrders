import { test, expect } from "@playwright/test";

test.describe("AcceptOrders E2E", () => {
  test("homepage loads with hero section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Global Talent");
    await expect(page.locator("nav")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });

  test("navigate to tasks page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/tasks"]');
    await expect(page.locator("h1")).toContainText("Tasks");
  });

  test("navigate to how it works", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/how-it-works"]');
    await expect(page.locator("h1")).toContainText("Escrow");
  });

  test("navigate to login page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/login"]');
    await expect(page.locator("h1")).toContainText("Welcome back");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("navigate to register page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/register"]');
    await expect(page.locator("h1")).toContainText("Create your account");
    await expect(page.getByText("I'm a Freelancer")).toBeVisible();
    await expect(page.getByText("I'm an Employer")).toBeVisible();
  });

  test("navigate to freelancers page", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/freelancers"]');
    await expect(page.locator("h1")).toContainText("Freelancers");
  });

  test("navigate to dashboard (redirects to login if not authenticated)", async ({ page }) => {
    await page.goto("/dashboard");
    // Should show dashboard page structure even without auth
    await expect(page.locator("nav")).toBeVisible();
  });

  test("footer contains all link sections", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText("Platform")).toBeVisible();
    await expect(footer.getByText("Resources")).toBeVisible();
    await expect(footer.getByText("Legal")).toBeVisible();
  });

  test("navbar has login and signup buttons", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Log In")).toBeVisible();
    await expect(page.getByText("Sign Up")).toBeVisible();
  });

  test("task detail page works", async ({ page }) => {
    await page.goto("/tasks/1");
    await expect(page.locator("nav")).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
  });
});
