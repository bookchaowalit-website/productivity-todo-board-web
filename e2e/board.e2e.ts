import { readFile } from "node:fs/promises";
import { expect, open, ready, test, watch } from "./fixtures";

const row = (text: string) => ({ hasText: text });

test("add, tick, filter and reload: the board keeps the work", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("button", { name: "Export JSON" })).toBeEnabled();
  await page.getByLabel("New task").fill("Send the invoice");
  await page.getByRole("group", { name: "Priority" }).getByRole("button", { name: "High" }).click();
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Added “Send the invoice” to Work · High priority.")).toBeVisible();
  await expect(page.getByLabel("New task")).toHaveValue("");

  await page
    .getByRole("checkbox", { name: "Send the invoice: mark as done" })
    .check({ force: true });
  const show = page.getByRole("group", { name: "Show" });
  await show.getByRole("button", { name: /^Open/ }).click();
  await expect(page.getByRole("listitem").filter(row("Send the invoice"))).toHaveCount(0);
  await show.getByRole("button", { name: /^Completed/ }).click();
  await expect(page.getByRole("listitem").filter(row("Send the invoice"))).toBeVisible();

  await page.reload();
  await ready(page);
  await expect(
    page.getByRole("checkbox", { name: "Send the invoice: mark as not done" }),
  ).toBeChecked();
});

test("remove and undo bring a task back", async ({ page }) => {
  await open(page);
  await page.getByLabel("New task").fill("Call the bank");
  await page.getByLabel("New task").press("Enter");
  await page.getByRole("button", { name: "Remove Call the bank" }).click();
  await expect(page.getByRole("listitem").filter(row("Call the bank"))).toHaveCount(0);
  await page.getByRole("group", { name: "Undo" }).getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("listitem").filter(row("Call the bank"))).toBeVisible();
});

test("a backup moves the board to another browser", async ({ page, browser, baseURL }) => {
  await open(page);
  await page.getByLabel("New task").fill("งานภาษาไทย 🎨");
  await page.getByLabel("New task").press("Enter");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON" }).click();
  const file = await (await download).path();
  expect(await readFile(file, "utf8")).toContain("งานภาษาไทย 🎨");

  const other = await browser.newContext({ baseURL });
  const second = await other.newPage();
  const check = await watch(second, baseURL!);
  await open(second);
  await expect(second.getByRole("button", { name: "Export JSON" })).toBeEnabled();
  await second.getByLabel("Import a Todo Board backup").setInputFiles(file);
  await expect(second.getByRole("listitem").filter(row("งานภาษาไทย 🎨"))).toBeVisible();
  await check();
  await other.close();
});

test("a wrong file or a damaged board never loses or breaks anything", async ({ page }) => {
  await open(page);
  await page.getByLabel("New task").fill("Keep me");
  await page.getByLabel("New task").press("Enter");
  await page
    .getByLabel("Import a Todo Board backup")
    .setInputFiles({
      name: "photo.json",
      mimeType: "application/json",
      buffer: Buffer.from("not json"),
    });
  await expect(
    page.getByText("That file is not a Todo Board backup. Nothing was changed."),
  ).toBeVisible();
  await expect(page.getByRole("listitem").filter(row("Keep me"))).toBeVisible();

  await page.evaluate(() => localStorage.setItem("todo-board-v2", "{broken"));
  await page.reload();
  await ready(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All tasks");
  await expect(page.getByLabel("New task")).toBeEditable();
});

test("full storage is reported, not hidden", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await open(page);
  await page.getByLabel("New task").fill("Not saved");
  await page.getByLabel("New task").press("Enter");
  await expect(page.getByRole("listitem").filter(row("Not saved"))).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Could not save" })).toBeVisible();
});

test("security headers, and a real 404 page", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("<h1");
});
