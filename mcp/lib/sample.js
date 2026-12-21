import * as cheerio from "cheerio";
import { normalizeText, pageUrl, readHtml } from "./site.js";

const SAMPLE_FILES = {
  en: "sample.html",
  zh: "zh-sample.html",
};

export function getSample(lang = "zh") {
  const file = SAMPLE_FILES[lang];
  if (!file) {
    throw new Error(`Unsupported language "${lang}". Use "zh" or "en".`);
  }

  const html = readHtml(file);
  const $ = cheerio.load(html);
  const rows = [];

  $("table.unit tr").each((_, element) => {
    const node = $(element);
    const cells = node.find("td");
    if (cells.length < 2) {
      return;
    }
    rows.push({
      label: normalizeText(cells.eq(0).text()),
      value: normalizeText(cells.eq(1).text()),
      total: node.hasClass("total"),
    });
  });

  const netRange =
    rows.find((row) => row.total)?.value ??
    normalizeText($("table.unit tr.total .v").text());

  const facts = [];
  $(".facts .fact").each((_, element) => {
    const node = $(element);
    facts.push({
      label: normalizeText(node.find(".k").text()),
      value: normalizeText(node.find(".v").text()),
    });
  });

  return {
    lang,
    source: `site/${file}`,
    url: pageUrl(file),
    title: normalizeText($(".sample-top .ttl").text()),
    verdict: normalizeText($(".sample-top .pill").text()),
    lead: normalizeText($(".page-head .lead").text()),
    rows,
    netRange,
    reasons: $(".exit li")
      .map((__, li) => normalizeText($(li).text()))
      .get(),
    facts,
  };
}
