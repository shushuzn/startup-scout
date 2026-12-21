import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const MCP_ROOT = path.resolve(here, "..");
export const REPO_ROOT = path.resolve(MCP_ROOT, "..");
export const SITE_ROOT = process.env.STARTUP_SCOUT_SITE_DIR
  ? path.resolve(process.env.STARTUP_SCOUT_SITE_DIR)
  : path.join(REPO_ROOT, "site");

export const SITE_BASE_URL = "https://shushuzn.github.io/startup-scout/";
