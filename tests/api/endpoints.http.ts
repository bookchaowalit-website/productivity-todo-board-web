import { expect, test } from "@playwright/test";
import { send } from "../http";

const call = (method: string, params?: object, id: unknown = 1) => ({ jsonrpc: "2.0", id, method, params });

test("health answers GET and HEAD only, and is never cached", async ({ request }) => {
  const got = await request.get("/api/health");
  expect(got.status()).toBe(200);
  expect(got.headers()["content-type"]).toContain("application/json");
  expect(got.headers()["cache-control"]).toBe("no-store");
  expect((await request.head("/api/health")).status()).toBe(200);
  for (const method of ["POST", "PUT", "DELETE"]) {
    expect((await request.fetch("/api/health", { method })).status(), method).toBe(405);
  }
});

test("MCP answers POST only", async ({ request }) => {
  for (const method of ["GET", "PUT", "DELETE"]) {
    expect((await request.fetch("/api/mcp", { method })).status(), method).toBe(405);
  }
});

test("MCP keeps the caller's id", async ({ request }) => {
  for (const id of [0, 7, "seven", "งาน"]) {
    const response = await send(request, "/api/mcp", call("ping", undefined, id));
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ jsonrpc: "2.0", id, result: {} });
  }
});

test("a body that is not JSON is a 400 parse error", async ({ request }) => {
  for (const body of ["", "{", "not json", '{"jsonrpc":"2.0",}']) {
    const response = await send(request, "/api/mcp", body);
    expect(response.status(), JSON.stringify(body)).toBe(400);
    expect((await response.json()).error.code).toBe(-32700);
  }
});

test("JSON that is not a request, an unknown method and an unknown tool are named", async ({ request }) => {
  const cases: [unknown, number][] = [
    ["null", -32600],
    ["[]", -32600],
    ['"ping"', -32600],
    [{ id: 1, method: "ping" }, -32600],
    [{ jsonrpc: "1.0", id: 1, method: "ping" }, -32600],
    [{ jsonrpc: "2.0", id: 1, method: 5 }, -32600],
    [call("resources/list"), -32601],
    [call("x".repeat(100_000)), -32601],
    [call("tools/call"), -32602],
    [call("tools/call", { name: "delete_everything" }), -32602],
  ];
  for (const [body, code] of cases) {
    const response = await send(request, "/api/mcp", body);
    expect((await response.json()).error.code, JSON.stringify(body).slice(0, 80)).toBe(code);
  }
});

test("a notification gets 202 and no reply, whatever its method", async ({ request }) => {
  for (const method of ["notifications/initialized", "ping", "tools/list", "nope"]) {
    const response = await send(request, "/api/mcp", { jsonrpc: "2.0", method });
    expect(response.status(), method).toBe(202);
    expect(await response.text(), method).toBe("");
  }
});
