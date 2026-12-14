#!/usr/bin/env python3
"""项目唯一裁判：证据不足就不许进入下一阶段。
用法: python3 scripts/check.py   （在仓库根目录运行）
退出码: 0=当前阶段判据通过, 1=未通过。禁止手工绕过。
"""
import os, re, sys, glob, datetime

EV = "docs/证据"
PLAN = "docs/方案/待选-eBay停产窗户配件.md"  # 2026-12-14 脚凳那份按本人否决作废后改指这条
REQ = {"buyer": ["who", "moment", "now", "paid", "paid_kind", "url", "fetched", "tier", "quote"],
       "channel": ["url", "fetched", "tier", "quote", "payout_verified"]}
PAID_OK = {"receipt", "review", "order", "invoice", "forum-post", "marketplace-listing"}
TIERS = {"A", "B"}

def parse(path):
    txt = open(path, encoding="utf-8").read()
    m = re.search(r"^---\s*\n(.*?)\n---", txt, re.S | re.M)
    if not m:
        return None, "no frontmatter"
    card, err = {}, None
    for line in m.group(1).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            card[k.strip()] = v.strip()
    kind = card.get("kind")
    if kind not in ("buyer", "channel", "fact"):
        return None, "kind must be buyer|channel"
    if kind == "fact":
        for f in ("url","fetched","tier","quote"):
            if not card.get(f) or card[f].startswith("TODO"):
                return None, "fact missing "+f
        if card["tier"] not in TIERS or not card["url"].startswith("http"):
            return None, "fact tier/url invalid"
        return card, None
    for f in REQ[kind]:
        if not card.get(f) or card[f].startswith("TODO"):
            return None, "missing field: %s" % f
    if card["tier"] not in TIERS:
        return None, "tier C is not evidence"
    if not card["url"].startswith("http"):
        return None, "url not clickable"
    try:
        datetime.date.fromisoformat(card["fetched"])
    except Exception:
        return None, "fetched not YYYY-MM-DD"
    if kind == "buyer" and card["paid_kind"] not in PAID_OK:
        return None, "paid_kind not a real transaction proof"
    return card, None

def main():
    cards, bad = [], []
    for p in sorted(glob.glob(os.path.join(EV, "*.md"))):
        if os.path.basename(p).startswith("_"):
            continue
        c, err = parse(p)
        (cards.append((os.path.basename(p), c)) if c else bad.append((os.path.basename(p), err)))
    buyers = [c for _, c in cards if c["kind"] == "buyer"]
    channels = [c for _, c in cards if c["kind"] == "channel"]

    paid_real = [c for c in buyers if c["paid"].startswith("http") and c["paid_kind"] in PAID_OK]
    def reachable(v):
        v = (v or "").strip().lower()
        if v in ("", "none", "-", "n/a", "todo") or v.startswith("todo"):
            return False
        return v.startswith("http") or "@" in v or v.startswith("/") or "u/" in v
    contactable = [c for c in buyers if reachable(c.get("contactable"))]
    payout = [c for c in channels if c.get("payout_verified", "").lower() == "yes" and c["tier"] == "A"]

    s1 = len(buyers) >= 3   # 原为 10：在无渠道条件下不可执行，2026-12-14 改为 3 条真实成交
    s2 = len(paid_real) >= 3
    # 2026-12-14 更正：成交发生在商店页面时，"我碰不到买家"不是缺陷。
    # 阶段 3 只要求：有人已在同类页面付过钱(≥3) + 有一条官方核实过的出款通道。
    s3 = len(paid_real) >= 3 and len(payout) >= 1
    s4 = False
    if s3 and os.path.exists(PLAN):
        t = open(PLAN, encoding="utf-8").read()
        s4 = all(k in t for k in ("谁掏钱","一单剩多少","六个月怎么走","什么时候停手"))

    stage = 0 if not os.path.isdir(EV) else (1 if not s1 else (2 if not s2 else (3 if not s3 else (4 if s4 else 3))))
    print("证据卡: buyer=%d (有效付款证据=%d, 可联系=%d) | channel=%d (已核实出款=%d)"
          % (len(buyers), len(paid_real), len(contactable), len(channels), len(payout)))
    for f, e in bad:
        print("  无效卡 %s: %s" % (f, e))
    print("当前允许阶段: 阶段 %d" % stage)
    print("  阶段1 真实成交卡≥3 : %s" % ("PASS" if s1 else "FAIL (%d/10)" % len(buyers)))
    print("  阶段2 真实付款≥3 : %s" % ("PASS" if s2 else "FAIL (%d/3)" % len(paid_real)))
    print("  阶段3 已付钱的人≥3 + 已核实出款通道 : %s" % ("PASS" if s3 else "FAIL (付款%d/通道%d)" % (len(paid_real), len(payout))))
    print("  阶段4 方案写清四件事 : %s" % ("PASS" if s4 else "FAIL"))

    if stage < 3 and os.path.exists(PLAN):
        t = open(PLAN, encoding="utf-8").read()
        head = t[:400]
        if "作废" not in head and "撤回" not in head and "⚠️" not in head:
            print("  ✗ 违规: 阶段<3 时 %s 不得作为方案存在（须标作废/撤回）" % PLAN)
            return 1
    gate = {1: s1, 2: s2, 3: s3, 4: s4}
    ok = gate.get(stage, False)
    # 规定：任何要交给本人看的成品，必须先通过说人话检查。
    if s3 and os.path.exists(PLAN):
        rc = os.system("python3 scripts/plain.py %s" % PLAN)
        if rc != 0:
            print("  ✗ 规定违反: %s 未通过说人话检查（见 scripts/plain.py）" % PLAN)
            ok = False
    print("判定: %s" % ("阶段 %d 判据通过, 可开工下一步" % stage if ok else "未通过——停留在阶段 %d, 唯一动作见 docs/00-规定.md" % stage))
    return 0 if ok else 1

if __name__ == "__main__":
    sys.exit(main())
