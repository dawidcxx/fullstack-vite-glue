/** @param {string} key */
export function getConfig(key) {
  const config =
    typeof window === "undefined" ? undefined : window.__APP_CONFIG__;
  if (config == null || !Object.hasOwn(config, key)) {
    return null;
  }
  return String(config[key]);
}
