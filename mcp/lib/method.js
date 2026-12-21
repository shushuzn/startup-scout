import * as cheerio from "cheerio";
import { normalizeText, pageUrl, readHtml } from "./site.js";

const METHOD_FILES = {
  en: "method.html",
  zh: "zh-method.html",
};

export function getMethod(lang = "zh") {
  const file = METHOD_FILES[lang];
  if (!file) {
    throw new Error(`Unsupported language "${lang}". Use "zh" or "en".`);
  }

  const html = readHtml(file);
  const $ = cheerio.load(html);
  const questions = [];

  $(".steps .step").each((index, element) => {
    const node = $(element);
    questions.push({
      order: index + 1,
      label: normalizeText(node.find(".num").text()),
      title: normalizeText(node.find(".ti").text()),
      description: normalizeText(node.find(".de").text()),
    });
  });

  return {
    lang,
    source: `site/${file}`,
    url: pageUrl(file),
    title: normalizeText($("title").first().text()),
    lead: normalizeText($(".page-head .lead").text()),
    questions,
  };
}
