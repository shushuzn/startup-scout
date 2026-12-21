import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const mcpRoot = path.resolve(here, "..");

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [path.join(mcpRoot, "server.js")],
  cwd: mcpRoot,
  stderr: "pipe",
});

const client = new Client({
  name: "startup-scout-smoke",
  version: "0.0.0",
});

const parse = (result) => JSON.parse(result.content[0].text);

try {
  await client.connect(transport);

  const instructions = client.getInstructions();
  assert.match(instructions ?? "", /compare_scenarios/);

  const tools = (await client.listTools()).tools.map((tool) => tool.name);
  const expectedTools = [
    "list_pages",
    "get_page",
    "search_site",
    "get_pricing",
    "get_mcp_pricing",
    "get_method",
    "get_sample",
    "list_evidence",
    "get_evidence",
    "calculate_unit_economics",
    "compare_scenarios",
    "sensitivity_analysis",
    "screen_idea",
    "list_screening_questions",
  ];
  for (const name of expectedTools) {
    assert.ok(tools.includes(name), `missing tool ${name}`);
  }

  const pages = parse(await client.callTool({ name: "list_pages", arguments: {} }));
  assert.equal(pages.pages.length, 8);

  const pricing = parse(
    await client.callTool({ name: "get_pricing", arguments: { lang: "zh" } }),
  );
  assert.equal(pricing.tiers.length, 3);

  const mcpPricing = parse(
    await client.callTool({ name: "get_mcp_pricing", arguments: { lang: "zh" } }),
  );
  assert.equal(mcpPricing.status, "limited_time_free");
  assert.equal(mcpPricing.models.length, 2);
  assert.equal(mcpPricing.models[0].currentPrice.CNY, 0);

  const calc = parse(
    await client.callTool({
      name: "calculate_unit_economics",
      arguments: {
        price: 100,
        platformFeePct: 10,
        cogs: 30,
        freight: 20,
      },
    }),
  );
  assert.equal(calc.revenue, 100);
  assert.equal(calc.net, 40);
  assert.equal(calc.breakEvenPrice, 55.56);

  const comparison = parse(
    await client.callTool({
      name: "compare_scenarios",
      arguments: {
        base: { price: 100, platformFeePct: 10, cogs: 30, freight: 20 },
        scenario: { price: 90, platformFeePct: 10, cogs: 30, freight: 20 },
      },
    }),
  );
  assert.equal(comparison.base.netPerOrder, 40);
  assert.equal(comparison.scenario.netPerOrder, 31);
  assert.equal(comparison.delta.netPerOrder, -9);

  const sensitivity = parse(
    await client.callTool({
      name: "sensitivity_analysis",
      arguments: {
        price: 100,
        platformFeePct: 10,
        cogs: 30,
        freight: 20,
        priceChanges: [-0.1, 0, 0.1],
        adChanges: [0],
      },
    }),
  );
  assert.equal(sensitivity.rows.length, 3);
  assert.equal(sensitivity.base.netPerOrder, 40);

  const evidence = parse(
    await client.callTool({ name: "list_evidence", arguments: {} }),
  );
  assert.equal(evidence.count, 5);

  const fact = parse(
    await client.callTool({ name: "get_evidence", arguments: { id: "fact-06" } }),
  );
  assert.equal(fact.slug, "fact-06");
  assert.match(fact.quote, /6\.97/);

  const screen = parse(
    await client.callTool({
      name: "screen_idea",
      arguments: {
        fundsWithdrawable: true,
        priceCoversCommission: false,
        demandFromPlatform: true,
        noCustomDevelopment: true,
        platformWontReplace: true,
      },
    }),
  );
  assert.equal(screen.verdict, "reject");
  assert.equal(screen.firstFailure.order, 2);

  const resources = (await client.listResources()).resources.map((r) => r.uri);
  assert.ok(resources.includes("startup-scout://pricing/zh"));
  assert.ok(resources.includes("startup-scout://mcp-pricing/zh"));
  assert.ok(resources.includes("startup-scout://pages"));
  assert.ok(resources.includes("startup-scout://evidence"));

  const resource = await client.readResource({ uri: "startup-scout://pricing/zh" });
  const pricingResource = JSON.parse(resource.contents[0].text);
  assert.equal(pricingResource.tiers.length, 3);

  const mcpPricingResource = await client.readResource({
    uri: "startup-scout://mcp-pricing/en",
  });
  const mcpPricingData = JSON.parse(mcpPricingResource.contents[0].text);
  assert.equal(mcpPricingData.models.length, 2);

  const pageResource = await client.readResource({
    uri: "startup-scout://page/home_zh",
  });
  const page = JSON.parse(pageResource.contents[0].text);
  assert.ok(page.text.length > 100);

  const evidenceResource = await client.readResource({
    uri: "startup-scout://evidence/fact-06",
  });
  const evidenceData = JSON.parse(evidenceResource.contents[0].text);
  assert.equal(evidenceData.slug, "fact-06");

  console.log(
    JSON.stringify(
      {
        ok: true,
        tools: tools.length,
        resources: resources.length,
        pageCount: pages.pages.length,
        calculatorNet: calc.net,
      },
      null,
      2,
    ),
  );
} finally {
  await client.close();
}
