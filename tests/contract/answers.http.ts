import { expect, test, type APIResponse } from "@playwright/test";
import Ajv from "ajv";
import { send } from "../http";
import schema from "./answers.schema.json";

// What callers (the deploy check, MCP clients) read. A change to a shape fails here until answers.schema.json says so.
const ajv = new Ajv({ allErrors: true, allowUnionTypes: true }).addSchema(schema);

async function matches(response: APIResponse, name: keyof typeof schema.definitions) {
  const body = await response.json();
  const valid = ajv.validate(`answers#/definitions/${name}`, body);
  expect(valid, `${name}: ${ajv.errorsText()} in ${JSON.stringify(body)}`).toBe(true);
  return body;
}

const call = (method: string, params?: object) => ({ jsonrpc: "2.0", id: 1, method, params });

test("GET /api/health keeps its shape", async ({ request }) => {
  await matches(await request.get("/api/health"), "health");
});

test("the MCP answers keep their shapes", async ({ request }) => {
  await matches(await send(request, "/api/mcp", call("initialize")), "initialize");
  const list = await matches(await send(request, "/api/mcp", call("tools/list")), "toolList");
  const tool = list.result.tools[0].name;
  const result = await matches(await send(request, "/api/mcp", call("tools/call", { name: tool })), "toolResult");
  const info = JSON.parse(result.result.content[0].text);
  expect(ajv.validate("answers#/definitions/appInfo", info), ajv.errorsText()).toBe(true);
});

test("MCP errors keep their shape", async ({ request }) => {
  for (const body of ["{", "[]", call("nope"), call("tools/call", { name: "nope" })]) {
    await matches(await send(request, "/api/mcp", body), "failure");
  }
});
