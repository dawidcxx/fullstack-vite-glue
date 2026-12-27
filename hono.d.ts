import type { PageMap } from "./lib.js";

export type RuntimeConfig = Record<string, unknown>;

export interface RegisterFrontendOptions {
  dist: string;
  config?: RuntimeConfig;
  pages?: PageMap;
}

export function registerFrontend(
  app: {
    routes: readonly { method: string; path: string }[];
    get(path: string, handler: () => Promise<Response>): unknown;
  },
  options: RegisterFrontendOptions,
): void;
