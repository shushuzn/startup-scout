import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { startHttpServer } from "../http-server.js";

const parse = (result) => JSON.parse(result.content[0].text);

test("serves remote MCP over Streamable HTTP", async (t) => {
  const { server, port } = await startHttpServer({
    port: 0,
    host: "127.0.0.1",
    env: { MCP_FREE_LIMIT_PER_MINUTE: "1000" },
  });
  t.after(() => server.close());

  const health = await fetch(`http://127.0.0.1:${port}/health`).then((res) => res.json());
  assert.equal(health.ok, true);
  assert.equal(health.transport, "streamable-http");
  assert.equal(health.access, "free");
  assert.equal(health.tier, "limited_time_free");

  const client = new Client({ name: "startup-scout-http-test", version: "0.0.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL(`http://127.0.0.1:${port}/mcp`),
  );
  await client.connect(transport);

  const tools = (await client.listTools()).tools.map((tool) => tool.name);
  assert.equal(tools.length, 14);
  assert.ok(tools.includes("calculate_unit_economics"));

  const pages = parse(await client.callTool({ name: "list_pages", arguments: {} }));
  assert.equal(pages.pages.length, 8);

  await client.close();
});

test("requires an API key when keys are configured", async (t) => {
  const { server, port } = await startHttpServer({
    port: 0,
    host: "127.0.0.1",
    env: { MCP_API_KEYS: "test-key", MCP_FREE_LIMIT_PER_MINUTE: "1000" },
  });
  t.after(() => server.close());

  const unauthorized = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
  });
  assert.equal(unauthorized.status, 401);

  const health = await fetch(`http://127.0.0.1:${port}/health`).then((res) => res.json());
  assert.equal(health.access, "api_key");

  const client = new Client({ name: "startup-scout-http-auth-test", version: "0.0.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL(`http://127.0.0.1:${port}/mcp`),
    { requestInit: { headers: { Authorization: "Bearer test-key" } } },
  );
  await client.connect(transport);
  const pages = parse(await client.callTool({ name: "list_pages", arguments: {} }));
  assert.equal(pages.pages.length, 8);
  await client.close();
});
