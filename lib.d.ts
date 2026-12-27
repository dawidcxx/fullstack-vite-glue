export const APP_CONFIG_GLOBAL: "__APP_CONFIG__";
export const CONFIG_PRELUDE_PLACEHOLDER: "/* app-config-prelude */";

export function serializeConfigPrelude(config: Record<string, unknown>): string;

export function pickByPrefix<T>(
  sourceObject: Record<string, T>,
  keyPrefix: string,
): Record<string, T>;

export type PageMap = Record<string, string>;
