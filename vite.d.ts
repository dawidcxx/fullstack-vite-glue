import type { PageMap } from "./lib.js";

interface DevServer {
  middlewares: {
    use(
      handler: (
        req: { method?: string; url?: string; originalUrl?: string },
        res: unknown,
        next: () => void,
      ) => void,
    ): unknown;
  };
}

export interface ViteGluePlugin {
  name: string;
  apply: "serve";
  transformIndexHtml?(html: string): string;
  configureServer?(server: DevServer): () => void;
}

export function fullViteGluePlugin(
  env?: Record<string, string>,
  pages?: PageMap,
): ViteGluePlugin[];

export function getHtmlInputsFromPages(
  pages: PageMap,
  prefix?: string,
): Record<string, string>;
