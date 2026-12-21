#!/usr/bin/env node
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import {
  PAGES,
  getPage,
  listPages,
  searchSite,
} from "./lib/site.js";
import { getPricing } from "./lib/pricing.js";
import { getMethod } from "./lib/method.js";
import { getSample } from "./lib/sample.js";
import { getMcpPricing } from "./lib/mcp-pricing.js";
import { getEvidence, listEvidence } from "./lib/evidence.js";
import {
  FIVE_QUESTIONS,
  calculateUnitEconomics,
  compareUnitEconomics,
  screenIdea,
  sensitivityAnalysis,
} from "./lib/calculator.js";

const SERVER_NAME = "startup-scout";
const SERVER_VERSION = "0.5.0";
const SERVER_INSTRUCTIONS =
  "成算 Reckoned public MCP. For factual claims, check the public pages (search_site, list_pages, get_page) and the public evidence records (list_evidence, get_evidence). Run the five-question screen in order with list_screening_questions then screen_idea; calculate one order with calculate_unit_economics and compare two scenarios with compare_scenarios, and test price/ad ranges with sensitivity_analysis. The same server is exposed over cloud Streamable HTTP and local stdio; the current cloud tier is the paid edition, free for a limited time.";

const jsonResult = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});

const jsonResource = (uri, data) => ({
  contents: [
    {
      uri: uri.href,
      mimeType: "application/json",
      text: JSON.stringify(data, null, 2),
    },
  ],
});

const langSchema = z
  .enum(["zh", "en"])
  .default("zh")
  .describe("Language of the public page: zh or en.");

const pageIdSchema = z
  .enum(PAGES.map((page) => page.id))
  .describe(
    `Page id. One of: ${PAGES.map((page) => `${page.id} (${page.label})`).join(", ")}.`,
  );

const money = (label) => z.number().min(0).optional().default(0).describe(label);

const economicsFields = {
  price: z.number().min(0).describe("Selling price per order."),
  currency: z
    .enum(["CNY", "USD"])
    .optional()
    .default("CNY")
    .describe("Currency code for display."),
  orders: z.number().positive().optional().default(1).describe("Number of orders."),
  platformFeePct: money("Platform commission as a percentage of revenue."),
  paymentFeePct: money("Payment processing fee as a percentage of revenue."),
  cogs: money("Product cost per order."),
  freight: money("Freight cost per order."),
  duty: money("Duty / tax cost per order."),
  fulfillment: money("Fulfillment / dropship handling cost per order."),
  storage: money("Storage cost per order."),
  returns: money("Expected returns / refund cost per order."),
  ads: money("Ad spend per order."),
  other: money("Other variable cost per order."),
};

const economicsSchema = z.object(economicsFields);

export function createServer() {
  const server = new McpServer(
    {
      name: SERVER_NAME,
      version: SERVER_VERSION,
    },
    { instructions: SERVER_INSTRUCTIONS },
  );

  server.registerTool(
    "list_pages",
    {
      title: "List site pages",
      description:
        "List the eight public pages of 成算 Reckoned / startup-scout with titles, descriptions and canonical URLs.",
      annotations: { readOnlyHint: true },
    },
    async () => jsonResult({ pages: listPages() }),
  );

  server.registerTool(
    "get_page",
    {
      title: "Read a site page",
      description:
        "Read one public site page as structured metadata plus extracted body text.",
      inputSchema: { id: pageIdSchema },
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => jsonResult(getPage(id)),
  );

  server.registerTool(
    "search_site",
    {
      title: "Search the public site",
      description:
        "Keyword search across the eight public pages. Returns ranked pages with a short snippet.",
      inputSchema: {
        query: z.string().min(1).describe("Search keywords."),
        limit: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .default(5)
          .describe("Maximum number of results."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ query, limit }) => jsonResult({ query, results: searchSite(query, limit) }),
  );

  server.registerTool(
    "get_mcp_pricing",
    {
      title: "Get MCP pricing",
      description:
        "Get the MCP billing models: monthly subscription and pay per call, with regular prices, included calls, overage, current effective price and promotion status.",
      inputSchema: { lang: langSchema },
      annotations: { readOnlyHint: true },
    },
    async ({ lang }) => jsonResult(getMcpPricing(lang)),
  );

  server.registerTool(
    "get_pricing",
    {
      title: "Get pricing",
      description:
        "Get the published pricing tiers for the English or Chinese pricing page, including amounts, billing period, features and ordering status.",
      inputSchema: { lang: langSchema },
      annotations: { readOnlyHint: true },
    },
    async ({ lang }) => jsonResult(getPricing(lang)),
  );

  server.registerTool(
    "get_method",
    {
      title: "Get the five-question method",
      description:
        "Get the five screening questions published on the method page, in order.",
      inputSchema: { lang: langSchema },
      annotations: { readOnlyHint: true },
    },
    async ({ lang }) => jsonResult(getMethod(lang)),
  );

  server.registerTool(
    "list_evidence",
    {
      title: "List public evidence records",
      description:
        "List the public evidence records under docs/证据 with ids, titles, kinds, tiers, source URLs, fetch dates and quotes. Optional keyword and kind filters.",
      inputSchema: {
        query: z.string().optional().describe("Optional keyword filter."),
        kind: z
          .enum(["buyer", "fact", "channel"])
          .optional()
          .describe("Optional kind filter."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ query, kind }) => {
      const evidence = listEvidence({ query, kind });
      return jsonResult({ count: evidence.length, evidence });
    },
  );

  server.registerTool(
    "get_evidence",
    {
      title: "Read a public evidence record",
      description:
        "Read one public evidence record, including the original quote, source URL, fetch date, related notes and full markdown content.",
      inputSchema: {
        id: z
          .string()
          .min(1)
          .describe("Evidence slug or id, e.g. fact-06, 事实-06 or channel-04."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ id }) => jsonResult(getEvidence(id)),
  );

  server.registerTool(
    "get_sample",
    {
      title: "Get the rejected sample",
      description:
        "Get the worked sample from the sample page: unit economics rows, net range, verdict, rejection reasons and public facts.",
      inputSchema: { lang: langSchema },
      annotations: { readOnlyHint: true },
    },
    async ({ lang }) => jsonResult(getSample(lang)),
  );

  server.registerTool(
    "calculate_unit_economics",
    {
      title: "Calculate unit economics",
      description:
        "Calculate one-off unit economics for a single product idea: revenue, platform and payment fees, per-order costs, net profit, margin, maximum ad spend per order excluding ads, and break-even price.",
      inputSchema: economicsFields,
      annotations: { readOnlyHint: true },
    },
    async (input) => jsonResult(calculateUnitEconomics(input)),
  );

  server.registerTool(
    "compare_scenarios",
    {
      title: "Compare two unit-economics scenarios",
      description:
        "Run two unit-economics calculations and return both results plus deltas for net per order, margin, break-even price and maximum ad spend. Useful for rechecking after a fee, price, freight or ad change.",
      inputSchema: {
        base: economicsSchema.describe("Baseline scenario."),
        scenario: economicsSchema.describe("Alternative scenario to compare."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ base, scenario }) =>
      jsonResult(compareUnitEconomics(base, scenario)),
  );

  server.registerTool(
    "sensitivity_analysis",
    {
      title: "Sensitivity analysis",
      description:
        "Run a grid of unit-economics scenarios across relative price changes and relative ad-spend changes, returning net per order, margin and verdict for each cell, plus best and worst cases.",
      inputSchema: {
        ...economicsFields,
        priceChanges: z
          .array(z.number().min(-1).max(10))
          .min(1)
          .max(9)
          .optional()
          .default([-0.1, 0, 0.1])
          .describe("Relative price changes, e.g. -0.1 for -10%."),
        adChanges: z
          .array(z.number().min(-1).max(20))
          .min(1)
          .max(9)
          .optional()
          .default([0, 0.5])
          .describe("Relative ad-spend changes, e.g. 0.5 for +50%."),
      },
      annotations: { readOnlyHint: true },
    },
    async (input) => jsonResult(sensitivityAnalysis(input)),
  );

  server.registerTool(
    "screen_idea",
    {
      title: "Screen an idea with five questions",
      description:
        "Run the five-question screen in order and return the first failed question, if any. Pass true/false for each question's answer.",
      inputSchema: {
        fundsWithdrawable: z
          .boolean()
          .describe("Q1: Can funds actually be withdrawn to the applicant's region?"),
        priceCoversCommission: z
          .boolean()
          .describe("Q2: Does the price cover platform/payment fees and delivery cost?"),
        demandFromPlatform: z
          .boolean()
          .describe("Q3: Does demand come from platform search rather than followers or spam?"),
        noCustomDevelopment: z
          .boolean()
          .describe("Q4: Can it be launched and delivered without custom development?"),
        platformWontReplace: z
          .boolean()
          .describe("Q5: Is there a clear owner and response to the platform building it too?"),
      },
      annotations: { readOnlyHint: true },
    },
    async (input) => jsonResult(screenIdea(input)),
  );

  server.registerTool(
    "list_screening_questions",
    {
      title: "List the five screening questions",
      description:
        "List the canonical five screening questions with their ids and order, for use with screen_idea.",
      annotations: { readOnlyHint: true },
    },
    async () => jsonResult({ questions: FIVE_QUESTIONS }),
  );

  server.registerResource(
    "pages",
    "startup-scout://pages",
    {
      title: "Site pages",
      description: "List of the eight public pages.",
      mimeType: "application/json",
    },
    async (uri) => jsonResource(uri, { pages: listPages() }),
  );

  for (const lang of ["zh", "en"]) {
    server.registerResource(
      `pricing-${lang}`,
      `startup-scout://pricing/${lang}`,
      {
        title: `Pricing (${lang})`,
        description: "Published pricing tiers.",
        mimeType: "application/json",
      },
      async (uri) => jsonResource(uri, getPricing(lang)),
    );
    server.registerResource(
      `method-${lang}`,
      `startup-scout://method/${lang}`,
      {
        title: `Method (${lang})`,
        description: "Five screening questions.",
        mimeType: "application/json",
      },
      async (uri) => jsonResource(uri, getMethod(lang)),
    );
    server.registerResource(
      `sample-${lang}`,
      `startup-scout://sample/${lang}`,
      {
        title: `Sample (${lang})`,
        description: "Rejected worked sample.",
        mimeType: "application/json",
      },
      async (uri) => jsonResource(uri, getSample(lang)),
    );
    server.registerResource(
      `mcp-pricing-${lang}`,
      `startup-scout://mcp-pricing/${lang}`,
      {
        title: `MCP pricing (${lang})`,
        description: "MCP billing models and current promotion.",
        mimeType: "application/json",
      },
      async (uri) => jsonResource(uri, getMcpPricing(lang)),
    );
  }

  server.registerResource(
    "evidence",
    "startup-scout://evidence",
    {
      title: "Public evidence index",
      description: "List of public evidence records with source URLs and dates.",
      mimeType: "application/json",
    },
    async (uri) => jsonResource(uri, { evidence: listEvidence() }),
  );

  server.registerResource(
    "evidence-item",
    new ResourceTemplate("startup-scout://evidence/{id}", {
      list: undefined,
      complete: {
        id: (value) =>
          listEvidence()
            .map((item) => item.slug)
            .filter((slug) => slug.startsWith(value)),
      },
    }),
    {
      title: "Public evidence record",
      description: "Read one public evidence record via startup-scout://evidence/{id}.",
      mimeType: "application/json",
    },
    async (uri, { id }) => jsonResource(uri, getEvidence(String(id))),
  );

  server.registerResource(
    "page",
    new ResourceTemplate("startup-scout://page/{id}", {
      list: undefined,
      complete: {
        id: (value) =>
          PAGES.map((page) => page.id).filter((id) =>
            id.startsWith(value),
          ),
      },
    }),
    {
      title: "Site page",
      description: "Read one public page by id via startup-scout://page/{id}.",
      mimeType: "application/json",
    },
    async (uri, { id }) => jsonResource(uri, getPage(String(id))),
  );

  return server;
}

export async function main() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

const isEntry =
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isEntry) {
  main().catch((error) => {
    console.error("[startup-scout-mcp] fatal:", error);
    process.exit(1);
  });
}
