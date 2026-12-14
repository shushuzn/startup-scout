# 07 | Framer 模板市场实测复核（2026-12-14）

## 一、为什么要复核

`research/02` 把 Framer 记成"模板销售平台抽成 0%、模板可拿 50% 订阅分成"，据此给 #07 打了 3.20 分并留作副线。本次逐字重读官方两页 + 抓真实 Marketplace 列表页后，**这个记录有一处错误、一处关键遗漏**。

## 二、A 级证据（官方原文，当日抓取）

**`framer.com/creators`**
- "Keep 100% of your Marketplace earnings"、"Framer takes a 0% cut from your work"
- "Refer users and get up to **50% commission**"、"Get **50% of their subscription for 12 months** when they upgrade"
- "**$753,000** total paid out to creators in November"、"**2025 Creator Payout $6.5M**"

**`framer.com/help/articles/how-the-creator-program-works/`**（页脚标 "Updated 4 days ago"）
- "For paid templates, you keep **100% of the revenue from your sales**."
- 佣金来源被限定得很清楚："**Templates can also generate referral commissions.** When someone upgrades to a paid Framer subscription through a template **remix link** … Plugins, components, and vectors **don't** generate referral commissions on their own."
- 入组方式：发布 Marketplace 产品即自动入组；手动申请时审核项包含 "**Your audience and reach**" 与 "How you plan to promote Framer"。
- **全文没有任何一句说明 Framer 如何向创作者付款**：无出款通道、无国家名单、无起付额、无税表要求。

## 三、关键遗漏：Framer 不经手钱

真实列表页 `framer.com/marketplace/templates/`（Trending，当日抓取，28 个可见条目）逐条看结账链接，**全部指向外部支付系统**：

| 模板 | 作者 | 价格 | 结账域名 |
|---|---|---|---|
| FeministAgent | Bilal | $29 | buy.polar.sh |
| Arpeggio | Tamas Bodo | $129 | dub.sh（自建） |
| NOVAK | R.k Abir | $122 | buy.polar.sh |
| ARTVYRA | Pixcut Studio LLC | $59 | buy.polar.sh |
| Sizzle | Alex & Co | $59 | contra.com/payment-link |
| VARENO | TOPMADE STUDIO | $149 | buy.polar.sh |
| Create | Tamas Bodo | $129 | dub.sh/create-allplans |
| Quillvanta | R.k Abir | $19 | buy.polar.sh |
| 其余 20 条 | 多人 | **Free** | framer.link（remix 链接） |

三个事实：

1. **所谓"0% 抽成"的代价是平台完全不管结算。** Framer 是个展厅，不是市场。成交要靠卖家自己贴 Polar / Contra / 自建链接，收款门槛原封不动落回我身上——而 **Polar 的出款依赖 Stripe 账户**（Contra 待测），这正是 04 号已确认大陆个人拿不到的那一类。
2. **Trending 位里 20/28 = 71% 挂免费**，且发免费的多半是同一个人后来卖付费（R.k Abir、Khusanjon Jurabaev、Aathif Thajudeen 同时出现在免费与付费列表）。免费模板是 remix 漏斗的入口，**漏斗的出口需要"你自己有观众"**——恰好是我没有的那一样。
3. 头部付费作者集中（Tamas Bodo 占两个 $129 位），价格带 **$19–$149**，客单低于 04 号定下的 $100 硬筛的只有 $19/$29/$59 三档，够线的 $122/$129/$149 都来自已有作品的作者。

## 四、判定

**#07 Framer 模板：由副线降为「不成立」，与 #01/#19 同一死因。**

- 我原以为它提供分发位＋结算，实际只提供曝光位，**结算与获客全要自带**；
- referral 佣金要求 remix 链接被点击后对方升级，转化率取决于发布者的既有影响力，官方申请页直接写"看你的 audience and reach"；
- 叠加 Framer 自己首页满屏的 AI 入口（AI design agent、Agents、Automations、"Start without AI"），模板作为产出的贬值方向和 #01 一致。

**这一步真正的收获**：至此，"在别人的市场上卖一次性数字商品"这一整族（Notion 模板 / Etsy 数字下载 / Canva / PromptBase / Framer / Shopify 主题）全部过完证据，共同结论是——**平台市场负责发现与展示，不负责让我的钱到账，也不负责替我建立信任**。之前把它们当作可行主线，是因为把"0% 抽成"误读成"0 门槛"。

## 五、因此本轮改押哪里

矩阵里只剩 **#02 AI 电话接待** 和 **#03 客户资料门户** 两条"替代较慢"的方向，二者都要求买家把**运营职责**交给我，而唯一能让陌生 SMB 交出职责的报价结构是**按月、可停、出事有人接**。它们的收款路径与商品线不同：客单 $200–500/月时，走 **PayPal 中国个人账户**收单笔商用款即可成立（04 号已确认这条路可用，低客单才卡手续费），不需要 Stripe。

所以决定是：**#02 提为主选（验证中）**，验证内容不是"再做一轮调研"，而是把一条真实可交付的服务先做出来：
1. 选定单一英语本地行业，用现成 no-code 语音/接待平台搭一条能接来电、能留言、能按规则转接的最小配置（不写代码，AI 辅助配置）；
2. 把报价写成**月度值守**结构并给出可核对的失败补偿条款；
3. 用外呼发出去，接受 0.4%–3.43% 的回复率现实，以"7 天内 ≥2 次真实回复、其中 ≥1 次问到价格"为 7 日线。

未证实的部分写清楚：具体转化率、客户是否愿把电话交给境外个人、Contra/Polar 能否出款到大陆——这三条在本文件里都不作结论。
