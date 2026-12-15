import { test, expect } from "@playwright/test";

test.describe("Blog", () => {
  test("index lists the release review", async ({ page }) => {
    await page.goto("/blog");

    await expect(page.locator("h1")).toContainText("Field notes");
    await expect(
      page.getByRole("link", { name: /VS Code 1\.148 Review: Agents That Keep Working/ })
    ).toBeVisible();
    await expect(page.getByText("Latest posts")).toBeVisible();
    await expect(page.getByText("Axiom Journal")).toBeVisible();
  });

  test("landing navigation reaches the blog", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Blog" }).first().click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(page.locator("h1")).toContainText("Field notes");
  });

  test("post renders content, settings, rating and table of contents", async ({ page }) => {
    await page.goto("/blog/vs-code-1-148-agent-workflow-review");

    await expect(page.locator("h1")).toContainText("VS Code 1.148 Review");
    await expect(
      page.getByRole("heading", { name: "Remote agents get real attention", level: 2 })
    ).toBeVisible();
    await expect(page.getByText("sessions.keepAwakeWhileWorking")).toBeVisible();
    await expect(page.getByText("Axiom score")).toBeVisible();
    await expect(page.getByText("8.5", { exact: true }).first()).toBeVisible();
    await expect(page.locator("nav[aria-label='On this page']")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Deprecations", level: 2 })).toBeVisible();
  });

  test("error state for an unknown slug", async ({ page }) => {
    const response = await page.goto("/blog/this-post-does-not-exist");
    expect(response?.status()).toBe(404);
  });

  test("drizzle checklist post renders code blocks and tables", async ({ page }) => {
    await page.goto("/blog/production-ready-drizzle-neon-checklist");

    await expect(page.locator("h1")).toContainText("Drizzle + Neon Checklist");
    await expect(page.getByRole("heading", { name: /Do not touch the database/ })).toBeVisible();
    await expect(page.getByText("src/lib/db/index.ts").first()).toBeVisible();
    await expect(page.locator("figure pre code").first()).toContainText("export const db = new Proxy");
    await expect(page.getByRole("columnheader", { name: "Root cause" })).toBeVisible();
    await expect(page.getByText("statement-breakpoint")).toBeVisible();
    await expect(page.locator("nav[aria-label='On this page']")).toBeVisible();
  });
});
