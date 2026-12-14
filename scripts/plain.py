#!/usr/bin/env python3
"""说人话检查器。用法：
  python3 scripts/plain.py 文件或文字...      （不给参数则检查 docs 下全部 .md）
命中黑话、超长句、光有数字没解释 → exit 1。
"""
import sys, os, re, glob

JARK = {
 "CPI": "每让一个人装上你的东西要花多少钱",
 "CPA": "每让一个人掏钱要花多少钱",
 "CAC": "每拉到一个买家要花多少钱",
 "LTV": "一个买家一辈子能给你多少钱",
 "ROI": "投进去的钱能回来多少",
 "GMV": "一共卖了多少钱",
 "SKU": "你摆上去卖的一个具体东西",
 "MVP": "先做最小的一个版本试水",
 "PMF": "真有人愿意买",
 "SOP": "一步一步照着做的清单",
 "benchmark": "别人的行情数",
 "ASO": "让人在应用商店里搜到你",
 "SEO": "让人在谷歌里搜到你",
 "funnel": "一层层漏下去的过程",
 "漏斗": "一层层漏下去的过程",
 "闭环": "从开头到收到钱都通了",
 "抓手": "能着手做的东西",
 "赋能": "（删掉）",
 "颗粒度": "细到什么程度",
 "心智": "人家脑子里怎么想你",
 "生态位": "你在哪儿赚钱",
 "单位经济": "卖一单是赚还是亏",
 "客单": "一次卖多少钱",
 "判据": "算不算过关的条件",
 "晋级": "进入下一步",
 "沉淀": "记下来",
 "对齐": "对一下",
 "复盘": "回头看看为什么",
 "跑通": "真的能做成",
 "代理指标": "用来猜真实情况的替代数字",
 "订阅制": "按月或按年反复扣钱",
 "买断制": "一次性付一笔钱",
 "tier A": "官方一手资料",
 "tier B": "第三方研究",
 "tier C": "别人转述的，不算证据",
 "证据卡": "一条记下来的事实",
 "转化率": "一百个看的人里几个掏钱",
 "留存": "用了以后还在用",
 "获客": "让人知道你",
 "分发": "东西摆在哪儿让人看见",
}

def check(label, text):
    bad = []
    if 'plain:ignore-file' in text[:300]:
        print('== %s: 整份豁免' % label)
        return 0
    keep = [ln for ln in text.splitlines()]
    for w, fix in JARK.items():
        for m in re.finditer(re.escape(w), text, re.I if len(w) > 3 else 0):
            line = text[:m.start()].count("\n") + 1
            if "plain:ignore" in text.splitlines()[line-1]:
                continue
            bad.append((line, w, fix))
    for i, ln in enumerate(text.splitlines(), 1):
        if "plain:ignore" in ln:
            continue
        s = ln.strip()
        if len(re.findall(r"[\u4e00-\u9fff]", s)) > 48:
            bad.append((i, "句子太长（超 48 字）", "拆成两三句"))
    for i, ln in enumerate(text.splitlines(), 1):
        if "plain:ignore" in ln:
            continue
        if re.search(r"[\$¥]\s?[\d,]+", ln) and not re.search(r"(等于|意思|就是|相当于|也就是)", ln):
            bad.append((i, "只报了数，没说是啥意思", "补一句人话解释"))
    print("== %s: %d 处" % (label, len(bad)))
    for line, w, fix in bad[:12]:
        print("   第%s行  %s → %s" % (line, w, fix))
    return len(bad)

def main():
    args = sys.argv[1:]
    total = 0
    if args and os.path.exists(args[0]):
        for p in args:
            total += check(p, open(p, encoding="utf-8").read())
    elif args:
        total += check("文字", " ".join(args))
    else:
        for p in sorted(glob.glob("docs/**/*.md", recursive=True)) + ["README.md"]:
            total += check(p, open(p, encoding="utf-8").read())
    print("总计 %d 处不合格" % total)
    return 1 if total else 0

if __name__ == "__main__":
    sys.exit(main())
