import type { Plugin } from "vite";
import type { PageMap } from "./lib.js";

export type ViteGluePlugin = Plugin;

export function fullViteGluePlugin(env?: Record<string, string>, pages?: PageMap): ViteGluePlugin[];

export function getHtmlInputsFromPages(
  pages: PageMap,
  prefix?: string,
): Record<string, string>;
