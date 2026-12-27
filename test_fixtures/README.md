# Vite + Hono

Run `bun run test` from the repository root to install dependencies, build the example, and test it.

To run the example yourself:

```sh
cd test_fixtures
bun install
```

For frontend development:

```sh
VITE_APP_NAME="Dev app" bun run dev
```

To serve the built frontend and `/api/hello` with Hono:

```sh
bun run build
VITE_APP_NAME="My runtime app" bun run start
```

Change `VITE_APP_NAME` and restart the server to change the heading without rebuilding.
