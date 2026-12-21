import * as cheerio from "cheerio";
import { normalizeText, pageUrl, readHtml } from "./site.js";

const PRICING_FILES = {
  zh: "zh-pricing.html",
  en: "pricing.html",
};

function num(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getMcpPricing(lang = "zh") {
  const file = PRICING_FILES[lang];
  if (!file) {
    throw new Error(`Unsupported language "${lang}". Use "zh" or "en".`);
  }

  const html = readHtml(file);
  const $ = cheerio.load(html);
  const root = $("#mcp-pricing");

  if (!root.length) {
    throw new Error(`MCP pricing block not found in site/${file}.`);
  }

  const models = [];
  root.find(".mcp-plan").each((_, element) => {
    const node = $(element);
    const model = node.attr("data-model");
    if (!model) {
      return;
    }

    models.push({
      id: model,
      name: normalizeText(node.find(".ti").text()) || node.attr("data-name"),
      billing: node.attr("data-billing") ?? null,
      regularPrice: {
        CNY: num(node.attr("data-regular-cny")),
        USD: num(node.attr("data-regular-usd")),
      },
      currentPrice: {
        CNY: num(node.attr("data-effective-cny")),
        USD: num(node.attr("data-effective-usd")),
      },
      includedCalls: num(node.attr("data-included-calls")),
      overagePerCall:
        node.attr("data-overage-cny") || node.attr("data-overage-usd")
          ? {
              CNY: num(node.attr("data-overage-cny")),
              USD: num(node.attr("data-overage-usd")),
            }
          : null,
      description: normalizeText(node.find(".de").text()),
    });
  });

  return {
    lang,
    source: `site/${file}`,
    url: pageUrl(file),
    heading: normalizeText($("#mcp .h2").text()),
    status: root.attr("data-status") ?? "unknown",
    statusLabel: root.attr("data-status-label") ?? "",
    note: normalizeText($("#mcp-pricing-note").text()),
    models,
  };
}
