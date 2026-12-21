import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "./paths.js";

export const EVIDENCE_ROOT = path.join(REPO_ROOT, "docs", "证据");

function parseFrontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, content: raw.trim() };
  }
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const index = line.indexOf(":");
    if (index === -1) {
      continue;
    }
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    meta[key] = value;
  }
  return { meta, content: match[2].trim() };
}

function slugFor(meta, file) {
  const id = meta.id ?? "";
  const fact = id.match(/^事实-(\d+)$/);
  if (fact) {
    return `fact-${fact[1]}`;
  }
  const code = id.match(/^E-(\d+)$/);
  if (code) {
    const number = String(Number(code[1])).padStart(2, "0");
    return `${meta.kind || "evidence"}-${number}`;
  }
  return file.replace(/\.md$/i, "");
}

function titleFor(file) {
  return file
    .replace(/\.md$/i, "")
    .replace(/^[^-]+-\d+-/, "");
}

function loadAll() {
  if (!fs.existsSync(EVIDENCE_ROOT)) {
    return [];
  }
  return fs
    .readdirSync(EVIDENCE_ROOT)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .sort()
    .map((file) => {
      const raw = fs.readFileSync(path.join(EVIDENCE_ROOT, file), "utf8");
      const { meta, content } = parseFrontMatter(raw);
      return {
        slug: slugFor(meta, file),
        id: meta.id ?? file.replace(/\.md$/i, ""),
        title: titleFor(file),
        kind: meta.kind ?? null,
        tier: meta.tier ?? null,
        url: meta.url ?? null,
        fetched: meta.fetched ?? null,
        quote: meta.quote ?? null,
        note: meta.note ?? null,
        who: meta.who ?? null,
        moment: meta.moment ?? null,
        now: meta.now ?? null,
        paid: meta.paid ?? null,
        paid_kind: meta.paid_kind ?? null,
        contactable: meta.contactable ?? null,
        payout_verified: meta.payout_verified ?? null,
        file: `docs/证据/${file}`,
        content,
      };
    });
}

export function listEvidence({ query, kind } = {}) {
  let items = loadAll();
  if (kind) {
    items = items.filter((item) => item.kind === kind);
  }
  if (query) {
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .map((term) => term.trim())
      .filter(Boolean);
    if (terms.length > 0) {
      items = items.filter((item) => {
        const haystack = [
          item.slug,
          item.id,
          item.title,
          item.kind,
          item.who,
          item.moment,
          item.now,
          item.quote,
          item.note,
          item.content,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return terms.every((term) => haystack.includes(term));
      });
    }
  }
  return items.map((item) => ({
    slug: item.slug,
    id: item.id,
    title: item.title,
    kind: item.kind,
    tier: item.tier,
    url: item.url,
    fetched: item.fetched,
    quote: item.quote,
  }));
}

export function getEvidence(id) {
  const needle = decodeURIComponent(String(id)).trim();
  const all = loadAll();
  const item = all.find(
    (entry) =>
      entry.slug === needle ||
      entry.id === needle ||
      entry.title === needle ||
      entry.file === needle ||
      entry.file.includes(needle),
  );
  if (!item) {
    throw new Error(
      `Unknown evidence "${needle}". Expected one of: ${all
        .map((entry) => entry.slug)
        .join(", ")}`,
    );
  }
  return item;
}
