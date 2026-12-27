import { expect, test } from "bun:test";
import { $ } from "bun";

const fixtures = `${import.meta.dir}/test_fixtures`;

test("Hono serves the Vite build with runtime config alongside the API", async () => {
  await $`bun install --frozen-lockfile`.cwd(fixtures);
  await $`bun run build`.cwd(fixtures);

  const { createApp } = await import("./test_fixtures/server.js");
  const app = createApp({ VITE_APP_NAME: "My runtime app" });

  const html = await (await app.request("/")).text();
  expect(html).toContain(
    'window.__APP_CONFIG__ = {"VITE_APP_NAME":"My runtime app"}',
  );

  const [, src] = html.match(/src="(\/assets\/[^"]+\.js)"/);
  const script = await app.request(src);
  expect(script.status).toBe(200);
  expect(await script.text()).toContain("VITE_APP_NAME");

  const api = await app.request("/api/hello");
  expect(await api.text()).toBe("Hello from Hono!");
}, 30_000);
