import { expect, test } from "@playwright/test";
import { send } from "../http";

// The built server as a whole: what one route says another must serve.
const local = (address: string) => new URL(address).pathname;

test("robots.txt, the sitemap and the MCP tool name one address, and every listed page answers", async ({ request }) => {
  const reply = await send(request, "/api/mcp", { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_app_info" } });
  const app = JSON.parse((await reply.json()).result.content[0].text);
  const robots = await (await request.get("/robots.txt")).text();
  const sitemapAt = /^Sitemap:\s*(\S+)$/im.exec(robots)?.[1];
  expect(sitemapAt).toBe(`${app.url}/sitemap.xml`);

  const sitemap = await (await request.get(local(sitemapAt!))).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  expect(pages.length).toBeGreaterThan(0);
  for (const page of pages) {
    expect(new URL(page).origin, page).toBe(new URL(app.url).origin);
    expect((await request.get(local(page))).status(), page).toBe(200);
  }
});

test("every script, style, font and share picture the home page names is served", async ({ request }) => {
  const html = await (await request.get("/")).text();
  const assets = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:_next|fonts)\/[^"]+)"/g)].map((match) => match[1]))];
  expect(assets.some((asset) => asset.split("?")[0].endsWith(".js"))).toBe(true);
  expect(assets.some((asset) => asset.split("?")[0].endsWith(".css"))).toBe(true);
  for (const asset of assets) {
    const response = await request.get(asset.replaceAll("&amp;", "&"));
    expect(response.status(), asset).toBe(200);
    if (asset.startsWith("/fonts/")) expect(response.headers()["cache-control"], asset).toContain("immutable");
  }

  const picture = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
  expect(picture).toBeTruthy();
  const shown = new URL(picture!.replaceAll("&amp;", "&"));
  const response = await request.get(shown.pathname + shown.search);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/");
});
