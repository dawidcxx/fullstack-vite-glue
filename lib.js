export const APP_CONFIG_GLOBAL = "__APP_CONFIG__";
export const CONFIG_PRELUDE_PLACEHOLDER = "/* app-config-prelude */";

/** @param {Record<string, unknown>} config */
export function serializeConfigPrelude(config) {
  const sorted = Object.fromEntries(
    Object.entries(config).sort(([left], [right]) => left.localeCompare(right)),
  );
  const json = JSON.stringify(sorted).replaceAll("<", "\\u003c");
  return `window.${APP_CONFIG_GLOBAL} = ${json};`;
}

export function pickByPrefix(sourceObject, keyPrefix) {
  return Object.fromEntries(
    Object.entries(sourceObject).filter(([key]) => key.startsWith(keyPrefix)),
  );
}
