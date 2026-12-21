import test from "node:test";
import assert from "node:assert/strict";

import { listPages, getPage, searchSite, PAGES } from "../lib/site.js";
import { getPricing } from "../lib/pricing.js";
import { getMethod } from "../lib/method.js";
import { getSample } from "../lib/sample.js";
import { getMcpPricing } from "../lib/mcp-pricing.js";
import { getEvidence, listEvidence } from "../lib/evidence.js";
import {
  FIVE_QUESTIONS,
  calculateUnitEconomics,
  compareUnitEconomics,
  screenIdea,
  sensitivityAnalysis,
} from "../lib/calculator.js";

test("lists all eight public pages", () => {
  const pages = listPages();
  assert.equal(pages.length, 8);
  assert.deepEqual(
    pages.map((page) => page.id),
    PAGES.map((page) => page.id),
  );
  for (const page of pages) {
    assert.ok(page.title.length > 0);
    assert.match(page.url, /^https:\/\/shushuzn\.github\.io\/startup-scout\//);
  }
});

test("reads a page with text and rejects unknown ids", () => {
  const page = getPage("home_zh");
  assert.equal(page.lang, "zh");
  assert.ok(page.text.length > 100);
  assert.throws(() => getPage("nope"), /Unknown page/);
});

test("searches the site in Chinese and English", () => {
  const zh = searchSite("资金能否到账");
  assert.ok(zh.length > 0);
  const en = searchSite("can the funds be withdrawn");
  assert.ok(en.length > 0);
  assert.deepEqual(searchSite("   "), []);
});

test("parses pricing for both languages", () => {
  const zh = getPricing("zh");
  const en = getPricing("en");
  assert.equal(zh.tiers.length, 3);
  assert.equal(en.tiers.length, 3);
  assert.deepEqual(
    zh.tiers.map((tier) => tier.amount),
    [0, 99, 1500],
  );
  assert.deepEqual(
    en.tiers.map((tier) => tier.amount),
    [0, 15, 220],
  );
  assert.equal(zh.tiers[0].currency, "CNY");
  assert.equal(en.tiers[0].currency, "USD");
  assert.throws(() => getPricing("fr"), /Unsupported language/);
});

test("parses the five method questions in order", () => {
  const zh = getMethod("zh");
  const en = getMethod("en");
  assert.equal(zh.questions.length, 5);
  assert.equal(en.questions.length, 5);
  assert.deepEqual(
    zh.questions.map((question) => question.order),
    [1, 2, 3, 4, 5],
  );
  assert.match(zh.questions[0].title, /资金/);
  assert.equal(en.questions[0].title, "Can the funds be withdrawn?");
});

test("parses MCP pricing: monthly and usage models, paid edition limited-time free", () => {
  const zh = getMcpPricing("zh");
  const en = getMcpPricing("en");
  for (const pricing of [zh, en]) {
    assert.equal(pricing.status, "limited_time_free");
    assert.equal(pricing.models.length, 2);
    assert.deepEqual(
      pricing.models.map((model) => model.id),
      ["monthly", "usage"],
    );
    for (const model of pricing.models) {
      assert.equal(model.currentPrice.CNY, 0);
      assert.equal(model.currentPrice.USD, 0);
    }
  }
  assert.equal(zh.models[0].regularPrice.CNY, 99);
  assert.equal(zh.models[0].regularPrice.USD, 15);
  assert.equal(zh.models[0].includedCalls, 3000);
  assert.equal(zh.models[0].overagePerCall.CNY, 0.05);
  assert.equal(zh.models[1].regularPrice.CNY, 0.05);
  assert.equal(zh.models[1].regularPrice.USD, 0.01);
  assert.equal(zh.models[1].includedCalls, null);
  assert.equal(zh.models[1].overagePerCall, null);
  assert.match(zh.heading, /限时免费/);
  assert.equal(zh.statusLabel, "限时免费");
  assert.equal(en.statusLabel, "Limited-time free");
  assert.throws(() => getMcpPricing("fr"), /Unsupported language/);
});

test("lists and reads public evidence records", () => {
  const all = listEvidence();
  assert.equal(all.length, 5);
  assert.ok(all.some((item) => item.slug === "fact-06"));
  assert.ok(all.some((item) => item.slug === "channel-04"));

  const fact = getEvidence("fact-06");
  assert.equal(fact.id, "事实-06");
  assert.equal(fact.kind, "fact");
  assert.equal(fact.fetched, "2026-12-14");
  assert.match(fact.quote, /6\.97/);
  assert.match(fact.url, /sellercentral\.amazon\.com/);
  assert.ok(fact.content.length > 50);

  const channel = getEvidence("通路-04");
  assert.equal(channel.slug, "channel-04");
  assert.equal(channel.payout_verified, "yes");

  assert.ok(listEvidence({ query: "床底" }).length >= 2);
  assert.deepEqual(
    listEvidence({ kind: "channel" }).map((item) => item.slug),
    ["channel-04"],
  );
  assert.throws(() => getEvidence("nope"), /Unknown evidence/);
});

test("parses the rejected sample", () => {
  const sample = getSample("zh");
  assert.match(sample.verdict, /否决/);
  assert.match(sample.netRange, /316\.1 ~ −77\.1|−316\.1 ~ −77\.1/);
  assert.ok(sample.rows.length >= 5);
  assert.ok(sample.reasons.length > 0);
  assert.ok(sample.facts.length > 0);
});

test("calculates unit economics", () => {
  const result = calculateUnitEconomics({
    price: 288,
    platformFeePct: 15,
    paymentFeePct: 2,
    cogs: 39.99,
    freight: 117,
    ads: 0,
  });
  assert.equal(result.revenue, 288);
  assert.equal(result.fees.platform, 43.2);
  assert.equal(result.fees.payment, 5.76);
  assert.equal(result.net, 82.05);
  assert.equal(result.verdict, "positive");
  assert.ok(result.maxAdSpendPerOrder > 0);
  assert.equal(result.breakEvenPrice, 189.14);
  assert.throws(() => calculateUnitEconomics({ price: -1 }), /price/);
});

test("compares two scenarios with deltas", () => {
  const base = {
    price: 288,
    platformFeePct: 15,
    paymentFeePct: 2,
    cogs: 39.99,
    freight: 117,
    ads: 0,
  };
  const scenario = { ...base, ads: 35 };
  const result = compareUnitEconomics(base, scenario);
  assert.equal(result.base.netPerOrder, 82.05);
  assert.equal(result.scenario.netPerOrder, 47.05);
  assert.equal(result.delta.netPerOrder, -35);
  assert.equal(result.delta.marginPct, -12.15);
  assert.equal(result.verdictChange.changed, false);
  assert.match(result.summary, /情景对比/);

  assert.throws(
    () => compareUnitEconomics(base, { ...scenario, currency: "USD" }),
    /same currency/,
  );
});

test("runs a price and ad sensitivity grid", () => {
  const result = sensitivityAnalysis({
    price: 288,
    platformFeePct: 15,
    paymentFeePct: 2,
    cogs: 39.99,
    freight: 117,
    ads: 35,
  });
  assert.equal(result.rows.length, 3);
  assert.equal(result.rows[0].cells.length, 2);
  assert.equal(result.base.netPerOrder, 47.05);
  assert.equal(result.best.netPerOrder, 70.95);
  assert.equal(result.best.priceChange, 0.1);
  assert.equal(result.worst.netPerOrder, 5.65);
  assert.match(result.summary, /敏感性分析/);
});

test("screens ideas in order and stops at the first failure", () => {
  const all = Object.fromEntries(FIVE_QUESTIONS.map((q) => [q.id, true]));
  assert.equal(screenIdea(all).verdict, "pass");

  const rejected = screenIdea({ ...all, priceCoversCommission: false });
  assert.equal(rejected.verdict, "reject");
  assert.equal(rejected.firstFailure.order, 2);
  assert.equal(rejected.firstFailure.id, "priceCoversCommission");
});
