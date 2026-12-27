import { Hono } from "hono";
import { registerFrontend } from "fullstack-vite-glue/hono";
import { pickByPrefix } from "fullstack-vite-glue/lib";

export function createApp(env = process.env) {
  const app = new Hono();
  app.get("/api/hello", (c) => c.text("Hello from Hono!"));
  registerFrontend(app, {
    dist: `${import.meta.dirname}/dist`,
    config: pickByPrefix(env, "VITE_"),
  });
  return app;
}

if (import.meta.main) {
  const server = Bun.serve({ fetch: createApp().fetch });
  console.log(server.url.href);
}
