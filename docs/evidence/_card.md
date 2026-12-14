# 证据卡模板（复制为 E-NNN-简述.md，裁判跳过本文件）

## buyer 卡（一手买家场景，阶段 1–3 的唯一有效计数单位）

```
---
id: E-000
kind: buyer
tier: A                      # A=当事人原话/交易痕迹；B=第三方研究；C 一律无效
url: https://TODO            # 可点开的出处（帖子/评论/工单/评价页），不是我自己写的总结
fetched: 2026-12-14
who: TODO                    # 具体身份，不接受"小商家/自由职业者"这类泛称
moment: TODO                 # 哪一天、哪个环节卡住
now: TODO                    # 他当时怎么顶：花了多少钱/多少小时/用了什么土办法
paid: https://TODO           # 已经为此付钱的痕迹所在 url
paid_kind: TODO              # receipt|review|order|invoice|forum-post|marketplace-listing
contactable: TODO            # 我能不能点到他：账号/邮箱/页面；没有就写 none
quote: "TODO"                # 原话，不要改写
---
```

## channel 卡（钱怎么进来的通路，阶段 3 的另一半）

```
---
id: E-000
kind: channel
tier: A
url: https://TODO            # 必须是平台官方页
fetched: 2026-12-14
payout_verified: no          # yes 仅当官方页明确写出"付到哪里/多久/什么身份可注册"
quote: "TODO"                # 官方原文摘录
note: TODO
---
```

## 三条禁止

1. 不得用卖方自己的定价/分成宣传页充当"有人付钱"的证据（`paid_kind` 没有 vendor-pricing-page 这个合法值）。
2. 不得填写我推断出来的 who/moment/now。填不出来就别建这张卡。
3. `tier: C`（转述、二手报道、无原文）直接判为无效卡。
