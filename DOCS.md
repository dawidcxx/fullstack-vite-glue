# fullstack-vite-glue API reference

Vite injects public config during development. Hono injects it when serving the built frontend. Browser code uses the same `getConfig` call in both environments.

See the [README](README.md) for setup and deployment.

## Imports

Use named imports from these package paths. There is no root export.

| Import from                  | Export                                           | Returns                                             |
| ---------------------------- | ------------------------------------------------ | --------------------------------------------------- |
| `fullstack-vite-glue/client` | `getConfig(key)`                                 | A string or `null`                                  |
| `fullstack-vite-glue/vite`   | `fullViteGluePlugin(env = {}, pages = {})`       | Two Vite plugins that run only during `serve`       |
| `fullstack-vite-glue/vite`   | `getHtmlInputsFromPages(pages, prefix = ".")`    | Vite build input names mapped to absolute paths     |
| `fullstack-vite-glue/hono`   | `registerFrontend(app, { dist, config, pages })` | `void`; registers GET routes on the Hono app        |
| `fullstack-vite-glue/lib`    | `pickByPrefix(sourceObject, keyPrefix)`          | A new object with matching keys, including prefixes |
| `fullstack-vite-glue/lib`    | `serializeConfigPrelude(config)`                 | JavaScript assigning `window.__APP_CONFIG__`        |

## Runtime config

**Every injected value is visible to the browser.** Keep secrets out of `env` and `config`. Neither integration filters keys automatically.

Place `<script>/* app-config-prelude */</script>` before your application scripts in each HTML entry point.

| Behavior              | Vite development server                       | Hono backend                                                                          |
| --------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| Example config source | `loadEnv(mode, import.meta.dirname, "VITE_")` | `pickByPrefix(process.env, "VITE_")`                                                  |
| Config captured when  | `fullViteGluePlugin(env, pages)` runs         | `registerFrontend(app, options)` runs                                                 |
| Placeholder present   | Replaces every occurrence                     | Replaces every occurrence                                                             |
| Placeholder missing   | Leaves HTML unchanged                         | Inserts a script just inside `<head>`, or before the document if there is no `<head>` |

`getConfig(key)` reads an own property of `window.__APP_CONFIG__` on each call.

| Stored value or condition        | Result                        |
| -------------------------------- | ----------------------------- |
| `"My app"` or `""`               | The original string           |
| `0`, `false`, or `null`          | `"0"`, `"false"`, or `"null"` |
| Missing key, config, or `window` | `null`                        |

For example, `getConfig("VITE_APP_NAME") ?? "My app"` preserves an empty string and uses the fallback for a missing key.

## Pages and routing

`PageMap` maps URL paths to HTML files relative to the frontend root. Use the same map for the Vite plugins, build inputs, and Hono routes.

```js
const pages = {
  "/": "index.html",
  "/app": "app.html",
  "/app/*": "app.html",
};
```

| Request         | Page selected by this map     |
| --------------- | ----------------------------- |
| `/`             | `index.html`                  |
| `/app`          | `app.html` via the exact path |
| `/app/settings` | `app.html` via `/app/*`       |

| Stage       | How `pages` is used                                                                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Development | For GET and HEAD requests, the plugin skips `.html` paths, trims trailing slashes, then tries an exact path followed by the closest parent wildcard. Rewrites preserve the query string.                            |
| Build       | `getHtmlInputsFromPages(pages, prefix)` resolves files against `prefix` and removes `.html` from input names. The example produces `index` and `app` inputs. Use the result as `build.rollupOptions.input` in Vite. |
| Production  | `registerFrontend` registers each path as a Hono GET route. Hono handles pattern matching and route order. Register API routes before broad wildcards like `/*`.                                                    |

## Hono options

| Option   | Type                      | Default and behavior                                                                                                     |
| -------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `dist`   | `string`                  | Required. Every file under this directory gets a public GET route at its relative path.                                  |
| `config` | `Record<string, unknown>` | `{}`. Use JSON-serializable values.                                                                                      |
| `pages`  | `PageMap`                 | If omitted, `/` serves `index.html` when present. An explicit map replaces this default. Pass `{}` for file routes only. |

Registration throws before adding routes if a page file is missing, an alias duplicates a file path, or a frontend path exactly matches an existing GET or ALL route.

| File                         | `Cache-Control`                       |
| ---------------------------- | ------------------------------------- |
| `.html` anywhere             | `no-cache`                            |
| Other files under `/assets/` | `public, max-age=31536000, immutable` |
| All other files              | `public, max-age=3600`                |

## Types and constants

| Import from                | Export                       | Definition                                  |
| -------------------------- | ---------------------------- | ------------------------------------------- |
| `fullstack-vite-glue/vite` | `ViteGluePlugin`             | Structural type for the development plugins |
| `fullstack-vite-glue/hono` | `RegisterFrontendOptions`    | Options for `registerFrontend`              |
| `fullstack-vite-glue/hono` | `RuntimeConfig`              | `Record<string, unknown>`                   |
| `fullstack-vite-glue/lib`  | `PageMap`                    | `Record<string, string>`                    |
| `fullstack-vite-glue/lib`  | `APP_CONFIG_GLOBAL`          | `"__APP_CONFIG__"`                          |
| `fullstack-vite-glue/lib`  | `CONFIG_PRELUDE_PLACEHOLDER` | `"/* app-config-prelude */"`                |
