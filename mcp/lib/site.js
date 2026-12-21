import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { SITE_BASE_URL, SITE_ROOT } from "./paths.js";

export const PAGES = [
  { id: "home", file: "index.html", lang: "en", label: "Home" },
  { id: "method", file: "method.html", lang: "en", label: "Method" },
  { id: "sample", file: "sample.html", lang: "en", label: "Sample" },
  { id: "pricing", file: "pricing.html", lang: "en", label: "Pricing" },
  { id: "home_zh", file: "zh.html", lang: "zh", label: "首页" },
  { id: "method_zh", file: "zh-method.html", lang: "zh", label: "筛选标准" },
  { id: "sample_zh", file: "zh-sample.html", lang: "zh", label: "样本" },
  { id: "pricing_zh", file: "zh-pricing.html", lang: "zh", label: "价格" },
];

const PAGE_IDS = new Set(PAGES.map((page) => page.id));

export function assertPageId(id) {
  if (!PAGE_IDS.has(id)) {
    throw new Error(
      `Unknown page "${id}". Expected one of: ${PAGES.map((page) => page.id).join(", ")}`,
    );
  }
}

export function readHtml(file) {
  return fs.readFileSync(path.join(SITE_ROOT, file), "utf8");
}

export function normalizeText(value) {
  return value.replace(/\s+/g, " ").trim();
}

export function pageUrl(file) {
  return new URL(file, SITE_BASE_URL).href;
}

export function extractPageMeta(html, page) {
  const $ = cheerio.load(html);
  return {
    id: page.id,
    lang: page.lang,
    label: page.label,
    path: `site/${page.file}`,
    url: pageUrl(page.file),
    title: normalizeText($("title").first().text()),
    description: normalizeText(
      $('meta[name="description"]').attr("content") ?? "",
    ),
  };
}

export function extractPageText(html) {
  const $ = cheerio.load(html);
  $("script, style, noscript, nav, footer, .pagenav").remove();
  const text = normalizeText($("body").text());
  return text;
}

export function listPages() {
  return PAGES.map((page) => extractPageMeta(readHtml(page.file), page));
}

export function getPage(id) {
  assertPageId(id);
  const page = PAGES.find((entry) => entry.id === id);
  const html = readHtml(page.file);
  const meta = extractPageMeta(html, page);
  return {
    ...meta,
    text: extractPageText(html),
  };
}

export function searchSite(query, limit = 5) {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);

  if (terms.length === 0) {
    return [];
  }

  const results = [];
  for (const page of PAGES) {
    const html = readHtml(page.file);
    const meta = extractPageMeta(html, page);
    const text = extractPageText(html);
    const haystack = text.toLowerCase();
    const score = terms.reduce(
      (total, term) => total + (haystack.includes(term) ? 1 : 0),
      0,
    );
    if (score === 0) {
      continue;
    }

    const lowerQuery = query.toLowerCase();
    let index = haystack.indexOf(lowerQuery);
    if (index === -1) {
      index = haystack.indexOf(terms[0]);
    }
    const start = Math.max(0, index - 90);
    const end = Math.min(text.length, index + 240);

    results.push({
      page: page.id,
      lang: page.lang,
      title: meta.title,
      url: meta.url,
      score,
      snippet: `${start > 0 ? "…" : ""}${text.slice(start, end)}${
        end < text.length ? "…" : ""
      }`,
    });
  }

  return results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}
