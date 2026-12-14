# 02 · AI 电话接待 / 语音值守（单一英语本地行业）

状态：**已放弃**（2026-12-14，本人当日否决；提出当日即废，未发出任何一封外呼、未打任何一通验证电话）。

> 放弃理由不是执行难度，而是**判断前提不成立**：这个成交动作要求一个美国本地承包商，把"公司号码 + 客户来电"这条命脉交给一个境外个人。我在第 4 节和第 7 节里把它列为"未证实"，本人判定它不可能成立——一个零案例、零口碑、无法上门、无法被追责的境外卖家，拿不到这个授权。冷邮件 0.4%–3.43% 的回复率不足以填补这个信任缺口。第 8–12 节的搭建包一并作废，仅作为"该方向曾被完整核算到单位经济层面"的记录保留。
>
> 同一理由连带否掉 #03（客户资料门户）：那同样要求对方把文件与流程交给我。

以下为放弃前的原始档案，保留以便复盘。


## 一句话定义

给**英语市场的单一本地服务行业（首选水管/电工/HVAC 一类高客单、来电即订单的行业）**，用**现成 no-code 语音平台配置 + 人工兜底值守**的方式，解决**漏接来电＝直接丢单**的问题；他们现在的代价是**前台/ answering service 每月 $300–$2,100，或干脆让电话去语音信箱**。

## 1. 问题与客户

- 目标客户画像：1–15 人的本地服务承包商，老板本人就是接单人与决策人，已在 Google Business Profile / Yelp / Angi 上买流量。
- 现在怎么解决：老板自己接（下班漏接）、雇前台（$15–25/h）、买传统 answering service（Smith.ai 定价页可查 $300–$2,100/月）、或装一个通用语音信箱。
- 已花的钱（A 级来源）：`smith.ai/pricing` Starter **$300 / 30 calls**、Basic **$810 / 90**、Pro **$2,100 / 300**，超量 $11.50 / $8.50，页面称 **5,000+ businesses**；`goodcall.com/pricing` Starter **$79** / Growth **$129** / Scale **$299** 每月（抓取 2026-12-14）。
- 止痛药还是维生素：**止痛药**，判断依据是"来电即订单"的行业里漏接一单的损失远大于月费；但注意——这条判断只在客户**已经知道自己漏接多少**时成立，否则仍是维生素。验证动作里必须包含"能不能让对方看到自己的漏接数量"。

## 2. 市场与竞品

- 直接竞品（定价见上，均为 A 级官方页）：Smith.ai（人+AI 混合接待，$300 起）、Goodcall（纯 AI 接待，$79 起）、Criya/Voiq 类 AI 语音代理、Retell/Vapi（**卖给开发者的底层，不卖给商家**，因此它们不是竞品而是我的供应商）。
- 间接替代：GoHighLevel 自带的 missed-call text-back、Facebook/Instagram 自动回复、语音信箱转短信。
- 差异化切入点（诚实版，尚未验证）：不是"更便宜"，而是**只做一个行业的话术 + 直接写进对方日历/工单系统 + 出事有人接**。这一层是 05 号审计里"替代较慢"的部分，因为平台内置 AI 生成的是流程，不是"半夜三点有人为漏接负责"。
- 风险：Goodcall $79 已经把价格下探到极低位。若客户只看价格，我活不下来；所以报价必须挂在"含值守"上，而不是"含软件"上。

## 3. 方案与交付

- MVP（2–4 周）：Vapi / Retell / Synthflow 任一平台配置一个行业话术 + Twilio 号码 + 来电转接规则（忙线/无人接→AI 接）+ 预约写入对方日历 + 每通电话的文字记录发给老板。**不写代码**，全部为后台配置与提示词。
- 明确不做：医疗、金融、法律行业（合规与责任）；不做多语言；不做自研语音模型；不承诺 100% 接听率以外的任何指标。
- 外部依赖：Vapi/Retell 账户与分钟成本、Twilio 号码（录音告知按州配置）、客户现有的 Google Business / Jobber / Housecall Pro 账号授权。
- 定价设想（依 A 级价格带，不是自报案例）：**$300 一次性搭建 + $199/月**（含 100 分钟 + 工作日人工兜底）。对标 Smith.ai $300/30 通，我方的可比锚点是"同样月费、分钟数更多、但只服务一个行业"。

## 4. 获客

- 前 20 个客户从哪来：**冷邮件 + 直接致电对方（用对方自己的漏接录音/营业时间做钩子）**。名单来源为 Google Maps 按城市 + 行业抓取，只挑营业时间外无应答的商家（这一条可当场验证：打过去听是否进语音信箱）。
- 单客获客成本估算（按 06 号 B 级口径，非承诺）：一套 1,000 封/天系统实测最低约 **$165/月**，回复率 **0.4%–3.43%**；按 1% 保守估，每月 22,000 封 → 220 回复 → 约 55 条有效对话。**若 55 条对话转化 1 单 $199/月，则当月 CAC ≈ $165**，模型成立；转化 0 单则不成立。这条算术是我要跑的判据，不是信念。
- 销售周期：本地承包商决策快，预期 1–2 周；但"把电话交给境外个人"是明确阻力，未证实。

## 5. 证据

| 日期 | 来源 | 事实 | 等级 |
|---|---|---|---|
| 2026-12-14 | smith.ai/pricing | $300/30、$810/90、$2,100/300 通话档位；5,000+ businesses | A |
| 2026-12-14 | goodcall.com/pricing | $79 / $129 / $299 三档月费 | A |
| 2026-12-14 | woodpecker.co（2,000 万+ 封冷邮件） | 冷邮件平均回复率 5.1%（2024）→3.43%（2026），归因含 AI 群发泛滥 | B |
| 2026-12-14 | belkins.io | 另一口径：2025 H1 0.50% → H2 0.40% | B |
| 2026-12-14 | research/06 B#9 | 可用外呼系统最低 $165/月；每邮箱安全 30–50 封/天；邮箱需 14–60 天预热 | C→B |
| 2026-12-14 | research/07 第五节 | 客单 ≥$200 时 PayPal 中国个人账户出款可行（04 号结论），不需 Stripe | A（官方名单）+ 本人推导 |

- 访谈记录：**无。** 这是当前最大的证据缺口，第 4 节的转化假设全部未经真人验证。

## 6. 评分

沿用 `docs/scorecard.md` 第 02 行的定性判断（痛点 5 / 付费 4 / 获客 3 / 竞争 3 / 交付 4 / 壁垒 3 / 现金流 4 / 合规 3 / 替代风险 3）。**加权小数按旧权重算，不作决策依据。**

真正决定这条线死活的是两个 3 分项：**获客（无自有渠道）** 与 **替代风险（平台 AI 与 $79 低价竞品双向挤压）**。

## 7. 结论

- 当前状态：**已放弃**（下述验收线随方向一并作废，未执行）。
- ~~7 天验收线（一周内可完成，判据明确）~~：
  1. 用 Google Maps 抓一个城市 + 一个行业共 **100 家**商家名单，逐家电话验证是否营业时间外进语音信箱，记录命中数；
  2. 在 Vapi 或 Retell 上做出一个可演示的配置（我自己的号码，能接、能留言、能写入日历），耗时不计入报价；
  3. 发 **150 封**冷邮件（小名单、深个性化，按 06 号 #8 的高回复率口径打），文案里附一段"你自己打你电话听听"的钩子；
  4. 通过线：**≥3 次真实回复，其中 ≥1 次问到价格或要求演示**。
- **放弃条件**：① 150 封 0 回复 → 判定文案或 ICP 错，先换 offer 再试一轮，不追加发送量；② 连续 5 次对话中 ≥3 次明确说"已经有 GoHighLevel/Goodcall 了" → 判定该行业已被低价工具占满，换行业而不是换方向；③ 若第 1 步显示目标商家几乎从不漏接（都在接）→ 痛点不成立，本方向**直接作废**；④ 若出现要求预付但 PayPal 个人账户收不了款 → 回到 04 号，全线暂停先解决收款。
- **本轮禁止的事**：不再新增赛道、不再做第 20 份调研、不在没有真人对话前写任何收入预测。

---

# 执行包（2026-12-14 补，`vapi.ai/pricing` 官方页当日抓取，A 级）

## 8. 平台选型（先定死，不再比较）

| 平台 | 结论 | 依据 |
|---|---|---|
| **Vapi** | **用这个** | 官方定价页：自助注册即送 **$5 免费额度**；**No Success Package $0 月费**，纯按分钟付费（pre-paid hosting **$0.05/min**，模型按成本透传）；免费档**已含 1 个 Vapi 电话号码**、4 路并发、全模型目录、测试与通话模拟（"Testing & simulation — Simulate calls before they reach your customers"）；"Included with every plan: **Unlimited agents**" |
| Synthflow | **排除** | 官方定价页已改成纯企业版：FAQ 原文 "**No.** Synthflow Core Enterprise does not offer a free plan, self-serve trial, or public per-minute pricing. Every deployment is scoped and priced as an annual enterprise agreement." 且 HIPAA/安全审查为前置，不符合"不做重合规"的约束 |
| Retell | 备选 | 未抓官方页，本轮不评。Vapi 跑通即不需要它 |
| Smith.ai / Goodcall | **不是选项** | 那是我要对标的竞品，不是我的供应商；转售它们没有毛利也没有差异化 |

### 单位经济（全部用 Vapi 页面上的数字算，无估算水分）

Vapi 官方计算器给出的 **1,000 分钟/月 = 总成本 $82–$129**，即约 **$0.082–0.129/分钟**。逐项：Hosting $0.05 + Deepgram $0.0095–0.0099 + OpenAI $0.0077–0.0452 + ElevenLabs $0.0146–0.0238 + 电话线路（Vapi 自家 telephony/SIP **$0 / 免费**，Twilio 则 Inbound $0.008、Outbound $0.014/min）。

- 我的报价 **$199/月 含 100 分钟** → 成本 **$8–13**，毛利 **94%+**；
- 客户超额（每多 100 分钟）成本 $8–13，按超量 $0.99/分钟 计价即可，对标 Smith.ai 超量 $8.50–11.50/通，仍有巨大价格优势；
- 一个客户跑满 1,000 分钟（约等于每天 33 通 × 1 分钟）成本也只有 $82–129 —— 说明**这个方向的钱不在成本端，全部在获客端**。第 4 节的验收线因此是唯一需要盯的东西。

## 9. 搭建 SOP（一次性，4–6 小时，不写代码）

1. `dashboard.vapi.ai/register` 注册（邮箱 + 信用卡充 $10 起，先用 $5 免费额度做演示也行）。
2. 用自带的 **1 个 Vapi phone number** 作为演示号，**第一周不要接客户真实业务号码**——演示只需要我的号。
3. Assistant → New：模型选页面默认（OpenAI 档，$0.0077–0.0452/min，先用中档即可），语音 ElevenLabs 美式英语，转写 Deepgram。
4. 粘贴第 10 节系统提示词，先填好 `{{业务名}}/{{营业时间}}/{{工单邮箱}}` 三个变量。
5. Tools 里接两个：① `sendSMS`（把通话摘要发给老板）② `bookAppointment`（日历）。官方页说明全平台可访问，无需自建服务器；如果日历接口卡住，**先砍掉日历，只做"记录+短信"**，别在这一步停超过 2 小时。
6. 用 **Testing & simulation** 跑 3 个自造场景（紧急漏水、问价、打错电话），把每段录音文字贴进第 12 节的表格。
7. 打开 **Critical monitoring** 默认项（官方页称每档都含 "Effectiveness & Compliance monitoring"）。
8. 录音/告知话术已写进提示词第 1 条，行业先只做水管/电工/HVAC，避开医疗、金融、法律。
9. 拨号测试：从我的手机打到 Vapi 号，确认接听、留言、短信落地三件事都通。
10. 通到这一步才允许发外呼邮件（没有可演示的东西就发，是浪费唯一的试错机会）。

## 10. 系统提示词（英文，直接可用）

```
You are the phone receptionist for {{business_name}}, a {{trade}} company serving {{city}}.
Speak in plain American English, calm and brief. One question at a time. Never exceed 2 sentences per turn.

FIRST, on any inbound call: "Thanks for calling {{business_name}}. This call is handled by our
automated receptionist and may be recorded. How can I help you?"

GOAL — capture, in this order, and confirm back at the end:
1. name (first and last), 2. callback number, 3. address or nearest cross street for the job,
4. what is happening (symptom, not diagnosis), 5. whether water/gas/electricity is actively
leaking, sparking, or the home has no power. If YES to 5: tell them to shut the main valve or
breaker if they know how, and to call 911 or their utility emergency line if they are unsafe,
then give {{emergency_number}} and end the call fast. Do not troubleshoot.
6. preferred time window: today / tomorrow morning / tomorrow afternoon / this week.

RULES
- Business hours are {{hours}}. If they ask for a human and no one picks up, take the details and
say a person from {{business_name}} will call back within {{sla}}.
- Never invent prices. If asked, say pricing depends on what is found on site and offer a callback
from a technician. If asked for a quote range, only say what is in {{price_notes}}.
- Never promise an arrival time you were not given.
- If the caller is a vendor, salesman, or collection call, politely take no details and end:
"We're not interested, thank you."
- If you do not understand after two attempts, apologize once and offer to take a message.
- Do not give medical, legal, or financial advice. Do not discuss other customers.

AFTER the call ends, write a message to {{owner_channel}} with: caller name, number, address,
issue, urgency (yes/no), requested window, and one line you judged the lead quality (hot / normal / junk).
```

## 11. 外呼与报价文案（发之前先小名单，50 家，不做 150 家）

- 钩子必须可当场核实：**先在他们营业时间外打一次他们的号码**，记下是否进语音信箱，只发给"确实漏接"的商家。邮件正文第一句写事实：
  "I called {{business}} at 7:42pm Tuesday and it went to voicemail. I left a test message — the caller was me."
- offer 一句话：24/7 answering that takes the name, number, address and the problem, texts you every call summary, and you can cancel any month. **$300 setup + $199/mo, 100 minutes included, $0.99/min after.**
- 反对处理（三句就够，别写长）：录音合规 → "按所在州配置开场告知，你随时可以关掉录音"；已有 GoHighLevel → "GHL 只发短信，我们接的是同一通电话，可以直接接进你的 GHL 号"；境外 → "通话全程在美国系统里完成，你只需要一个转接设置，我这边负责配置与每月值守报告"。
- 序列：D1 事实 + 演示号；D4 一段 40 秒演示录音；D9 一句"要不要我先免费接一周，只挑下班后的来电"。

## 12. 首月开销与外包上限对照

| 项目 | 金额 | 来源 |
|---|---|---|
| Vapi 充值（演示 + 首个客户） | $10–20 | 官方页 $5 免费额度 + pre-paid $0.05/min |
| 外呼基础设施（域名/邮箱/验证/工具，最小配置） | **$165/月** | `research/06` B#9（1,000 封/天口径，本阶段只需 50–150 封，可压到 ~$40） |
| 演示录音/文案的零星外包 | ≤¥2,000/件，总额 ≤¥10,000 | 本人已确认上限 |
| 合计现金支出（首月，保守） | **< $100 ≈ ¥750** | 远低于 ¥20,000 资金下限 |

结论：**这条线几乎不花钱，花的是外呼与被拒的时间。** 所以下一版档案只允许新增两类内容：100 家名单的漏接命中数、以及每一次真实回复的原话。

