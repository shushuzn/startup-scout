# startup-scout MCP

成算 Reckoned / startup-scout 的远程 MCP server（Streamable HTTP），同时保留本地 stdio 作为开发调试入口。它只读读取仓库 `site/` 下的公开页面与 `docs/证据/` 下的公开证据，不写入用户数据；当前提供 14 个工具与 10 个资源；付费版目前限时免费，云端公网入口即将开放，敬请期待。

## 安装与运行

```bash
cd mcp
npm install
```

### 云端 Remote MCP（Streamable HTTP）

```bash
npm run start:http
```

服务监听 `0.0.0.0:8080`（可用 `PORT` 与 `HOST` 覆盖），提供以下端点：

- `POST /mcp`：Streamable HTTP MCP 端点，支持 JSON 响应、CORS 与 `Authorization: Bearer` / `X-API-Key` 鉴权。
- `GET /`、`GET /health`：返回服务名称、版本、传输方式、当前档位与每分钟限额。

环境变量：

| 变量 | 说明 |
|---|---|
| `PORT` | 监听端口，默认 `8080` |
| `HOST` | 监听地址，默认 `0.0.0.0` |
| `MCP_API_KEYS` | 逗号分隔的 API Key；为空时限时免费期间直接开放，设置后要求请求头携带 `Authorization: Bearer <key>` 或 `X-API-Key: <key>` |
| `MCP_FREE_LIMIT_PER_MINUTE` | 限时免费期间按 IP 每分钟请求上限，默认 `120`；设为 `0` 可关闭限流 |
| `STARTUP_SCOUT_SITE_DIR` | 覆盖默认读取的 `../site` 目录，便于本地调试 |

付费版目前限时免费，云端公网入口即将开放，敬请期待；未启用付款与自动扣费；`MCP_API_KEYS` 与分钟限额用于上线后切换访问控制与计量，接口保持不变。

### 本地 stdio（调试）

```bash
npm start
```

`npm start` 启动 stdio 服务，供 MCP 客户端本地连接与调试。服务默认读取 `../site`，公开证据固定读取仓库 `docs/证据/`。初始化时会返回一段使用指引，说明页面、证据、五问筛选、单笔测算与情景对比的调用顺序。

## 客户端配置

### 远程（Streamable HTTP）

云端公网入口开放后，将地址替换为实际部署后的域名；限时免费期间无需密钥。启用 API Key 后按需添加请求头：

```json
{
  "mcpServers": {
    "startup-scout": {
      "type": "http",
      "url": "https://YOUR_DEPLOYED_DOMAIN/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

### 本地 stdio（调试）

将路径替换为本仓库的绝对路径：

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

已全局安装或 `npm link` 后，也可以直接运行：

```json
{
  "mcpServers": {
    "startup-scout": {
      "command": "startup-scout-mcp"
    }
  }
}
```

## 部署

仓库根目录提供两种云端部署配置：

- `render.yaml`：Render Web Service，构建 `cd mcp && npm ci --omit=dev`，启动 `cd mcp && node http-server.js`，健康检查 `/health`；`MCP_API_KEYS` 在平台上单独配置，不写入仓库。
- `Dockerfile`：基于 `node:22-alpine`，复制 `mcp/`、`site/`、`docs/` 后执行 `node http-server.js`，默认暴露 `8080`。

```bash
docker build -t startup-scout-mcp .
docker run -p 8080:8080 -e MCP_FREE_LIMIT_PER_MINUTE=120 startup-scout-mcp
```

部署完成后将公网地址配置到站点与客户端；仓库内不硬编码部署域名。

## 工具

| 工具 | 作用 |
|---|---|
| `list_pages` | 列出 8 个公开页面及标题、描述、URL |
| `get_page` | 按页面 id 读取一个页面的元信息与正文 |
| `search_site` | 在 8 个页面中做关键词搜索，返回排序结果与摘要 |
| `get_pricing` | 读取中文或英文价格页的档位、价格、计费方式与状态 |
| `get_mcp_pricing` | 读取 MCP 的两种计费模式、原价、当前价格与状态 |
| `get_method` | 读取五个问题的原文与顺序 |
| `get_sample` | 读取被否决样本的测算表、结余区间、否决原因与公开事实 |
| `list_evidence` | 列出 `docs/证据/` 下的公开证据记录，可按关键词与类型筛选 |
| `get_evidence` | 读取单条证据的原话、来源链接、查阅日期与全文 |
| `calculate_unit_economics` | 单笔测算：收入、平台与支付费率、各项成本、结余、结余率、不含广告的可承受广告上限与盈亏平衡售价 |
| `compare_scenarios` | 情景对比：对两组参数分别测算，返回结余、结余率、盈亏平衡售价与广告上限的差值及判定变化 |
| `sensitivity_analysis` | 敏感性分析：按价格变化与广告变化生成测算网格，返回每个情景的结余、结余率、判定及最好/最差情景 |
| `screen_idea` | 按顺序执行五问筛选，返回首个未通过的问题 |
| `list_screening_questions` | 列出五问的 id、顺序与标题 |

页面 id：`home`、`method`、`sample`、`pricing`、`home_zh`、`method_zh`、`sample_zh`、`pricing_zh`。

`calculate_unit_economics` 的金额与费率参数均为可选（默认 0），`price` 必填；`orders` 默认 1。`maxAdSpendPerOrder` 不含广告成本。

## MCP 收费

| 模式 | 原价 | 当前 |
|---|---|---|
| 按月订阅 | ¥99 / 月（$15 / 月），含每月 3,000 次工具调用，超出 ¥0.05 / 次（$0.01 / 次） | 付费版限时免费 ¥0 / 月 |
| 按量付费 | ¥0.05 / 次（$0.01 / 次），无月费 | 付费版限时免费 ¥0 / 次 |

付费版目前限时免费，云端公网入口即将开放，敬请期待；限时免费期间全部工具可直接使用，并按 IP 每分钟限流。尚未开通付款与自动扣费，限时免费结束后按上述订阅或按量方式计费，具体开通方式另行公布。上述信息同步展示在公开价格页的 MCP 区块，并由 `get_mcp_pricing` 与 `startup-scout://mcp-pricing/{zh,en}` 提供。

## 资源

| URI | 内容 |
|---|---|
| `startup-scout://pages` | 页面列表 |
| `startup-scout://pricing/zh`、`startup-scout://pricing/en` | 价格 |
| `startup-scout://mcp-pricing/zh`、`startup-scout://mcp-pricing/en` | MCP 计费模式与当前档位 |
| `startup-scout://method/zh`、`startup-scout://method/en` | 五个问题 |
| `startup-scout://sample/zh`、`startup-scout://sample/en` | 样本 |
| `startup-scout://evidence` | 公开证据索引 |
| `startup-scout://evidence/{id}` | 按证据 slug 读取单条证据，如 `fact-06`、`channel-04` |
| `startup-scout://page/{id}` | 按页面 id 读取页面 |

## 测试

```bash
npm test       # 解析与测算单元测试 + Streamable HTTP 远程调用与鉴权测试
npm run smoke  # 通过 MCP SDK Client 连接 stdio server，检查工具与资源
npm run test:http  # 仅运行 Streamable HTTP 测试
```
