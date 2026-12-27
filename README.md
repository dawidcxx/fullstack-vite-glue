# ![Fullstack Vite Glue](https://raw.githubusercontent.com/dawidcxx/fullstack-vite-glue/main/assets/banner.svg)

The missing 20% of Vite to give you 80% of the benefits
without the bloat that full server-side rendering
solutions bring. Let your clients do the rendering while
you get the DevOps benefits of an integrated solution.

[API reference: imports, runtime config, and routing](https://github.com/dawidcxx/fullstack-vite-glue/blob/main/DOCS.md)

## Frontend

1. Add glue: `bun add fullstack-vite-glue`
2. Add a config placeholder to `index.html`:

```html
<script>
  /* app-config-prelude */
</script>
```

3. Use the Vite plugin:

```js
import { defineConfig, loadEnv } from "vite";
import { fullViteGluePlugin } from "fullstack-vite-glue/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, "VITE_");

  return {
    plugins: [fullViteGluePlugin(env)],
  };
});
```

4. Read the config in your application:

```jsx
import { getConfig } from "fullstack-vite-glue/client";

export default function App() {
  return <h1>{getConfig("VITE_APP_NAME") ?? "My app"}</h1>;
}
```

5. Done.

## Backend

1. Add glue: `bun add fullstack-vite-glue`
2. Mount your frontend app:

```js
if (process.env.NODE_ENV === "production") {
  const frontendDistPath = resolve(
    dirname(fileURLToPath(import.meta.url)),
    "public",
  );
  registerFrontend(app, {
    dist: frontendDistPath,
    pages: { "/": "index.html" },
    config: pickByPrefix(process.env, "VITE_"),
  });
}
```

3. Done.

## Deployment

Include your **built** frontend in your production image.

```Dockerfile
FROM oven/bun:1-alpine AS builder
WORKDIR /app

COPY frontend/ ./frontend/
RUN cd frontend && bun install --frozen-lockfile && bun run build

COPY backend/ ./backend/
RUN cd backend && bun install --frozen-lockfile \
    && bun build ./server.js --target=bun --outfile=./dist/server.js

FROM oven/bun:1-alpine
WORKDIR /app

COPY --from=builder /app/backend/dist/ ./
COPY --from=builder /app/frontend/dist/ ./public/

ENV NODE_ENV=production PORT=8080
EXPOSE 8080
CMD ["bun", "server.js"]
```

Now you can run your Vite app with runtime configuration:

```sh
docker run --rm -p 8080:8080 -e VITE_APP_NAME="My runtime app" my-image
```

## License

[MIT + NO CLAUDE License (MITNC-1.0)](https://github.com/dawidcxx/fullstack-vite-glue/blob/main/LICENSE)

## LLM Notice

Functional code written and reviewed by humans. Typescript files, tests and API docs are maintained by LLMs
