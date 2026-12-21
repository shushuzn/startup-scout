# startup-scout

**先算账，再掏钱。**

面向客户的落地页及支撑样本的公开证据。中英文各四页，静态托管于 GitHub Pages。

## 已部署

| 页面 | 英文 | 中文 |
|---|---|---|
| 首页：样本与测算 | [打开](https://shushuzn.github.io/startup-scout/) | [打开](https://shushuzn.github.io/startup-scout/zh.html) |
| 五个问题 | [打开](https://shushuzn.github.io/startup-scout/method.html) | [打开](https://shushuzn.github.io/startup-scout/zh-method.html) |
| 否决样本 | [打开](https://shushuzn.github.io/startup-scout/sample.html) | [打开](https://shushuzn.github.io/startup-scout/zh-sample.html) |
| 价格与下单方式 | [打开](https://shushuzn.github.io/startup-scout/pricing.html) | [打开](https://shushuzn.github.io/startup-scout/zh-pricing.html) |

| 英文首页二维码 | 中文首页二维码 |
|---|---|
| ![英文首页二维码](site/qr-en.png) | ![中文首页二维码](site/qr-zh.png) |

页面位于 `site/`，通过 `gh-pages` 分支发布。

## 联系与付款

- 免费月报：国内通过微信公众号发布；国外通过 Substack 发布。链接将在注册完成后更新。
- 付费下单：国内通过爱发电，支持微信支付与支付宝；国外渠道将在注册完成后更新。

## 目录

| 路径 | 是什么 |
|---|---|
| `site/` | 公开落地页：8 个页面、样式、脚本与二维码 |
| `docs/证据/` | 公开证据卡：事实与通路来源、口径与更新时间 |
| `mcp/` | 本地 stdio MCP server：页面读取、搜索、价格、五问、样本、公开证据、单笔测算、情景对比、敏感性分析与五问筛选 |

## MCP

`mcp/` 提供本地 stdio MCP server，直接读取 `site/` 下的公开页面与 `docs/证据/` 下的证据文件，无需联网。详见 [`mcp/README.md`](mcp/README.md)。

```bash
cd mcp
npm install
npm start
```

客户端配置：

```json
{
  "mcpServers": {
    "startup-scout": {
      "command": "node",
      "args": ["/absolute/path/to/startup-scout/mcp/server.js"]
    }
  }
}
```

### MCP 收费

| 模式 | 原价 | 当前 |
|---|---|---|
| 按月订阅 | ¥99 / 月（$15 / 月），含每月 3,000 次工具调用，超出 ¥0.05 / 次（$0.01 / 次） | 限时免费 ¥0 / 月 |
| 按量付费 | ¥0.05 / 次（$0.01 / 次），无月费 | 限时免费 ¥0 / 次 |

当前尚未开通付款与自动扣费；价格同时展示在公开价格页的 MCP 区块。

## 价格

| 档位 | 价格 |
|---|---|
| 免费月报 | ¥0 / 月 |
| 单方向一页纸 | ¥99 / 份 |
| 单方向深度评估 | ¥1,500 / 次 |
