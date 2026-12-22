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

- 复盘月报：国内通过微信公众号发布；国外通过 Substack 发布。链接将在注册完成后更新。
- 付费下单：国内通过爱发电，支持微信支付与支付宝；国外渠道将在注册完成后更新。

## 目录

| 路径 | 是什么 |
|---|---|
| `site/` | 公开落地页：8 个页面、样式、脚本与二维码 |
| `docs/证据/` | 公开证据卡：事实与通路来源、口径与更新时间 |
| `mcp/` | 云端 Remote MCP server（Streamable HTTP，保留本地 stdio 调试）：页面读取、搜索、价格、五问、样本、公开证据、单笔测算、情景对比、敏感性分析与五问筛选 |
| `Dockerfile`、`render.yaml` | 云端部署配置 |

## MCP

`mcp/` 提供云端 Remote MCP server（Streamable HTTP），只读读取 `site/` 下的公开页面与 `docs/证据/` 下的证据文件，不写入用户数据；同时保留本地 stdio 作为开发调试入口。付费版目前限时免费，云端公网入口即将开放，敬请期待。详见 [`mcp/README.md`](mcp/README.md)。

```bash
cd mcp
npm install
npm run start:http   # 云端端点：POST /mcp，GET /health；默认端口 8080
npm start            # 本地 stdio 调试
```

远程客户端配置（云端公网入口开放后，将域名替换为实际部署后的地址）：

```json
{
  "mcpServers": {
    "startup-scout": {
      "type": "http",
      "url": "https://YOUR_DEPLOYED_DOMAIN/mcp"
    }
  }
}
```

启用 API Key 后添加 `"headers": {"Authorization": "Bearer YOUR_API_KEY"}`。部署可使用仓库根目录的 `Dockerfile` 或 `render.yaml`；`MCP_API_KEYS` 与 `MCP_FREE_LIMIT_PER_MINUTE` 通过环境变量配置。

### MCP 收费

| 模式 | 原价 | 当前 |
|---|---|---|
| 按月订阅 | ¥99 / 月（$15 / 月），含每月 3,000 次工具调用，超出 ¥0.05 / 次（$0.01 / 次） | 付费版限时免费 ¥0 / 月 |
| 按量付费 | ¥0.05 / 次（$0.01 / 次），无月费 | 付费版限时免费 ¥0 / 次 |

付费版目前限时免费，云端公网入口即将开放，敬请期待；限时免费期间全部工具可直接使用，并按 IP 每分钟限流。付款与自动扣费尚未开通，限时免费结束后按上述订阅或按量方式计费。价格同时展示在公开价格页的 MCP 区块。

## 价格

| 档位 | 价格 |
|---|---|
| 复盘月报 | ¥0 / 月 |
| 先手简报 | ¥99 / 份 |
| 定局报告 | ¥1,500 / 次 |

## 版权

本项目为专有项目，保留所有权利。未经著作权人书面许可，不得复制、修改、分发、商用或以其他方式使用本项目内容。第三方依赖、引用内容及公开数据仍适用其原有许可。详见 [`LICENSE`](LICENSE)。
