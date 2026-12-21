#!/usr/bin/env node
import http from "node:http";
import { createServer } from "./server.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const SERVER_NAME = "startup-scout";
const SERVER_VERSION = "0.5.0";
const MAX_BODY_BYTES = 1024 * 1024;

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers":
    "content-type, authorization, x-api-key, mcp-session-id, mcp-protocol-version, last-event-id",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
};

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    ...CORS_HEADERS,
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function getHeader(req, name) {
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

function credential(req) {
  const auth = getHeader(req, "authorization");
  if (auth && auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return getHeader(req, "x-api-key")?.trim() || null;
}

function clientIp(req) {
  const forwarded = getHeader(req, "x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      const error = new Error("Request body too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) {
    return undefined;
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Invalid JSON body.");
    error.status = 400;
    throw error;
  }
}

export function createHttpServer(options = {}) {
  const env = options.env ?? process.env;
  const apiKeys = new Set(
    String(env.MCP_API_KEYS ?? "")
      .split(",")
      .map((key) => key.trim())
      .filter(Boolean),
  );
  const freeLimitPerMinute = Number(env.MCP_FREE_LIMIT_PER_MINUTE ?? 120);
  const buckets = new Map();

  function consumeQuota(ip) {
    if (!Number.isFinite(freeLimitPerMinute) || freeLimitPerMinute <= 0) {
      return true;
    }
    const now = Date.now();
    const windowStart = now - 60_000;
    const entries = (buckets.get(ip) ?? []).filter((time) => time > windowStart);
    if (entries.length >= freeLimitPerMinute) {
      buckets.set(ip, entries);
      return false;
    }
    entries.push(now);
    buckets.set(ip, entries);
    if (buckets.size > 10_000) {
      for (const [key, times] of buckets) {
        if (!times.some((time) => time > windowStart)) {
          buckets.delete(key);
        }
      }
    }
    return true;
  }

  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS_HEADERS);
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");

    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      sendJson(res, 200, {
        ok: true,
        name: SERVER_NAME,
        version: SERVER_VERSION,
        transport: "streamable-http",
        endpoint: "/mcp",
        access: apiKeys.size > 0 ? "api_key" : "free",
        tier: "limited_time_free",
        freeLimitPerMinute:
          Number.isFinite(freeLimitPerMinute) && freeLimitPerMinute > 0
            ? freeLimitPerMinute
            : null,
      });
      return;
    }

    if (url.pathname !== "/mcp") {
      sendJson(res, 404, { error: "Not found." });
      return;
    }

    if (req.method === "GET" || req.method === "DELETE") {
      sendJson(
        res,
        405,
        {
          jsonrpc: "2.0",
          error: { code: -32000, message: "Method not allowed." },
          id: null,
        },
        { allow: "POST, OPTIONS" },
      );
      return;
    }

    if (req.method !== "POST") {
      sendJson(res, 405, { error: "Method not allowed." }, { allow: "POST, OPTIONS" });
      return;
    }

    if (apiKeys.size > 0) {
      const key = credential(req);
      if (!key || !apiKeys.has(key)) {
        sendJson(
          res,
          401,
          { error: "A valid API key is required." },
          { "www-authenticate": "Bearer" },
        );
        return;
      }
    }

    if (!consumeQuota(clientIp(req))) {
      sendJson(
        res,
        429,
        { error: "Too many requests. Please retry later." },
        { "retry-after": "60" },
      );
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      sendJson(res, error.status ?? 400, { error: error.message });
      return;
    }

    const mcpServer = createServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    let closed = false;
    const close = () => {
      if (closed) {
        return;
      }
      closed = true;
      Promise.resolve(transport.close?.())
        .catch(() => {})
        .finally(() => Promise.resolve(mcpServer.close?.()).catch(() => {}));
    };

    res.on("close", close);
    res.on("finish", close);

    try {
      await mcpServer.connect(transport);
      await transport.handleRequest(req, res, body);
    } catch (error) {
      console.error("[startup-scout-mcp] request failed:", error?.message ?? error);
      if (!res.headersSent) {
        sendJson(res, 500, {
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error." },
          id: null,
        });
      } else {
        res.end();
      }
      close();
    }
  });
}

export async function startHttpServer(options = {}) {
  const port = Number(options.port ?? process.env.PORT ?? 8080);
  const host = options.host ?? process.env.HOST ?? "0.0.0.0";
  const server = createHttpServer(options);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolve);
  });
  const address = server.address();
  return { server, port: typeof address === "object" && address ? address.port : port };
}

const isEntry =
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isEntry) {
  startHttpServer()
    .then(({ port }) => {
      console.log(`[startup-scout-mcp] listening on 0.0.0.0:${port}`);
    })
    .catch((error) => {
      console.error("[startup-scout-mcp] fatal:", error);
      process.exit(1);
    });
}
