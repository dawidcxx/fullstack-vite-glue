import { readdirSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";
import { CONFIG_PRELUDE_PLACEHOLDER, serializeConfigPrelude } from "./lib.js";

export function registerFrontend(app, { dist, config = {}, pages }) {
  const root = resolve(dist);
  const prelude = serializeConfigPrelude(config);
  const routes = new Map();

  for (const entry of readdirSync(root, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;

    const file = join(entry.parentPath, entry.name);
    const path = "/" + relative(root, file).split(sep).join("/");
    routes.set(path, fileHandler(file, path, prelude));
  }

  const aliases =
    pages ?? (routes.has("/index.html") ? { "/": "index.html" } : {});
  for (const [path, file] of Object.entries(aliases)) {
    if (routes.has(path)) throw new Error(`Duplicate GET route: ${path}`);
    const handler = routes.get(`/${file}`);
    if (!handler) throw new Error(`Missing frontend page: ${file}`);
    routes.set(path, handler);
  }

  // Check all conflicts before registering any routes.
  for (const { method, path } of app.routes) {
    if ((method === "GET" || method === "ALL") && routes.has(path)) {
      throw new Error(`Duplicate GET route: ${path}`);
    }
  }
  for (const [path, handler] of routes) app.get(path, handler);
}

function fileHandler(file, path, prelude) {
  const ext = extname(file);
  const isHtml = ext === ".html";
  const cache = isHtml
    ? "no-cache"
    : path.startsWith("/assets/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=3600";
  const headers = {
    "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
    "Cache-Control": cache,
  };

  return async () => {
    const body = isHtml
      ? injectConfig(await readFile(file, "utf8"), prelude)
      : await readFile(file);
    return new Response(body, { headers });
  };
}

function injectConfig(html, prelude) {
  if (html.includes(CONFIG_PRELUDE_PLACEHOLDER)) {
    return html.replaceAll(CONFIG_PRELUDE_PLACEHOLDER, () => prelude);
  }

  const script = `<script>${prelude}</script>`;
  const head = /<head(?:\s[^>]*)?>/i.exec(html);
  if (!head) return `${script}${html}`;
  const index = head.index + head[0].length;
  return `${html.slice(0, index)}${script}${html.slice(index)}`;
}

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
