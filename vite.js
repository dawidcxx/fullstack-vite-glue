import { resolve } from "node:path";
import { CONFIG_PRELUDE_PLACEHOLDER, serializeConfigPrelude } from "./lib.js";

/**
 * @param {Record<string, string>} [env]
 * @param {import("./lib.js").PageMap} [pages]
 */
export function fullViteGluePlugin(env = {}, pages = {}) {
  const configPrelude = serializeConfigPrelude(env);
  return [
    {
      name: "fullstack-vite-glue/dev-inject-config",
      apply: "serve",
      transformIndexHtml(html) {
        return html.replaceAll(CONFIG_PRELUDE_PLACEHOLDER, () => configPrelude);
      },
    },
    {
      name: "fullstack-vite-glue/dev-server",
      apply: "serve",
      configureServer(server) {
        return () => {
          server.middlewares.use((req, _res, next) => {
            if (!req.url || (req.method !== "GET" && req.method !== "HEAD"))
              return next();
            const url = new URL(req.originalUrl ?? req.url, "http://localhost");
            const page = getSpaFallbackPage(url.pathname, pages);
            if (page) req.url = `/${page}${url.search}`;
            next();
          });
        };
      },
    },
  ];
}

/**
 * @param {import("./lib.js").PageMap} pages
 * @param {string} [prefix]
 */
export function getHtmlInputsFromPages(pages, prefix = ".") {
  return Object.fromEntries(
    // Page files -> Vite rollup inputs, e.g. { index: "/abs/index.html" }.
    Object.values(pages).map((file) => [
      file.replace(/\.html$/, ""),
      resolve(prefix, file),
    ]),
  );
}

function getSpaFallbackPage(pathname, pages) {
  if (pathname.endsWith(".html")) return;

  const path = pathname.replace(/\/+$/, "") || "/";
  if (pages[path]) return pages[path];

  // /app/admin/edit → /app/admin/* → /app/* → /*
  let parent = path;
  while (parent) {
    parent = parent.slice(0, parent.lastIndexOf("/"));
    const page = pages[`${parent}/*`];
    if (page) return page;
  }
}
