# startup-scout

找一份**能开工的创业方案**。不是打工、不是接活、不是先攒经验。

**这份只写目录，不写进展。** 进展一律去下面两处看，本文件不随一轮轮改动。

## 已部署

给客户看的落地页，拆成四页，中英各一份：

| 页面 | 英文 | 中文 |
|---|---|---|
| 首页：结论与四问 | [打开](https://shushuzn.github.io/startup-scout/) | [打开](https://shushuzn.github.io/startup-scout/zh.html) |
| 五道闸与常见问题 | [打开](https://shushuzn.github.io/startup-scout/method.html) | [打开](https://shushuzn.github.io/startup-scout/zh-method.html) |
| 样本与付费简报的差别 | [打开](https://shushuzn.github.io/startup-scout/sample.html) | [打开](https://shushuzn.github.io/startup-scout/zh-sample.html) |
| 价格与退款规则 | [打开](https://shushuzn.github.io/startup-scout/pricing.html) | [打开](https://shushuzn.github.io/startup-scout/zh-pricing.html) |

| 扫码开英文页 | 扫码开中文页 |
|---|---|
| ![英文页二维码](site/qr-en.png) | ![中文页二维码](site/qr-zh.png) |

页面文件在 `site/`，发布走 `gh-pages` 分支，二维码图片同样存在 `site/` 里，不依赖外部服务。

## 目录

| 路径 | 是什么 | 什么时候该动它 |
|---|---|---|
| `docs/00-规定.md` | 我该怎么做 | 冻结，不再改 |
| `docs/01-条件与约束.md` | 你给过的条件：钱、时间、收款方式、不做什么 | 你改口径时 |
| `docs/02-禁区.md` | 被否掉的方向和理由 | 只加不删 |
| `docs/03-决策日志.md` | 每次取舍、依据、什么时候翻案，按日期往后接 | 每轮追加 |
| `docs/方案/` | 每份一个文件，开头两个字写状态：已定 / 待选 / 已废 | 有方案时 |
| `docs/证据/` | 一条记下来的事实，或一条钱的通路，带出处和日期 | 核到新东西时 |
| `docs/扫描/` | 一轮扫描的笔记，两位序号加主题 | 每轮扫描时 |

## 四类东西各归各位

- 结论写进 `docs/方案/`，改状态就改开头那两个字，文件名跟着改。
- 事实写进 `docs/证据/`，`事实-` 或 `通路-` 加两位序号。
- 过程写进 `docs/扫描/`。
- 取舍和翻案写进 `docs/03-决策日志.md`。
- 台账写进 `docs/证据/_索引.md`：哪条在台上、每张卡撑谁、还欠哪些数，只登记这一处。

## 现在哪份是已定

`docs/方案/` 里开头写"已定"的那一份。只有一个，也可能暂时没有。

## 检查（我自己用）

| 命令 | 查什么 |
|---|---|
| `python3 scripts/links.py` | 写过的路径是否真的存在 |
| `python3 scripts/plain.py` | 是否说人话 |
| `python3 scripts/check.py` | 证据够不够撑一份方案 |
