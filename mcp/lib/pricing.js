import * as cheerio from "cheerio";
import { normalizeText, pageUrl, readHtml } from "./site.js";

const PRICING_FILES = {
  en: "pricing.html",
  zh: "zh-pricing.html",
};

function parseAmount(priceText) {
  const match = priceText.match(/([¥$])\s*([\d,.]+)/);
  if (!match) {
    return { amount: null, currency: null };
  }
  return {
    amount: Number(match[2].replace(/,/g, "")),
    currency: match[1] === "¥" ? "CNY" : "USD",
  };
}

export function getPricing(lang = "zh") {
  const file = PRICING_FILES[lang];
  if (!file) {
    throw new Error(`Unsupported language "${lang}". Use "zh" or "en".`);
  }

  const html = readHtml(file);
  const $ = cheerio.load(html);
  const tiers = [];

  $(".plan").each((_, element) => {
    const node = $(element);
    const priceText = normalizeText(node.find(".pr").text());
    const parts = priceText.split("/");
    const statusText = normalizeText(node.find(".btn").last().text());
    const { amount, currency } = parseAmount(priceText);

    tiers.push({
      name: normalizeText(node.find(".nm").text()),
      amount,
      currency,
      priceText,
      billing: parts.length > 1 ? parts.slice(1).join("/").trim() : null,
      features: node
        .find("li")
        .map((__, li) => normalizeText($(li).text()))
        .get(),
      status: /coming soon|敬请期待/i.test(statusText)
        ? "coming_soon"
        : "available",
      statusText,
    });
  });

  return {
    lang,
    source: `site/${file}`,
    url: pageUrl(file),
    title: normalizeText($("title").first().text()),
    description: normalizeText(
      $('meta[name="description"]').attr("content") ?? "",
    ),
    ordering: /coming soon|敬请期待/i.test($("body").text())
      ? "coming_soon"
      : "open",
    tiers,
  };
}
