import { expect, test } from "@playwright/test";
import { open, watch } from "../../e2e/fixtures";
import { send } from "../http";

const FRAME = "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com";

test("pages, data routes, files and the 404 page all carry the security headers", async ({ request }) => {
  for (const path of ["/", "/api/health", "/og.png", "/no-such-page"]) {
    expect((await request.get(path)).headers(), path).toMatchObject({
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "content-security-policy": FRAME,
    });
  }
});

test("no address on this site can be used to send a visitor somewhere else", async ({ request, baseURL }) => {
  const own = [new URL(baseURL!).host, "bookchaowalit.com"];
  const tries = [
    "/more-projects?next=https://evil.example",
    "/more-projects?url=//evil.example",
    "//evil.example/",
    "/%2F%2Fevil.example/",
    "/%5Cevil.example/",
  ];
  for (const path of tries) {
    const response = await request.get(`${baseURL}${path}`, { maxRedirects: 0 });
    const location = response.headers()["location"];
    if (location) expect(own, `${path} -> ${location}`).toContain(new URL(location, baseURL).host);
  }
});

test("the server's own files are not served", async ({ request }) => {
  for (const path of ["/.env", "/.env.local", "/package.json", "/.next/BUILD_ID", "/next.config.ts"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("markup sent to the MCP route comes back as data, not as a page", async ({ request }) => {
  const script = "<script>alert(1)</script>";
  const response = await send(request, "/api/mcp", { jsonrpc: "2.0", id: script, method: script });
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});

test("markup in a task, typed or imported from a file, is shown as text and never runs", async ({ page, baseURL }) => {
  const check = await watch(page, baseURL!);
  const typed = '<img src=x onerror="window.pwned=1">';
  const imported = "<script>window.pwned=2</script>";
  await open(page);
  await page.getByLabel("New task").fill(typed);
  await page.getByLabel("New task").press("Enter");
  await page.getByLabel("Import a Todo Board backup").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify([{ id: "x", text: imported, completed: false, priority: "low", category: "work" }])),
  });
  await expect(page.getByRole("listitem").filter({ hasText: imported })).toBeVisible();
  await open(page);
  await expect(page.getByRole("listitem").filter({ hasText: imported })).toBeVisible();
  expect(await page.evaluate(() => (window as { pwned?: number }).pwned)).toBeUndefined();
  await check();
});
