import { defineConfig, loadEnv } from "vite";
import { fullViteGluePlugin } from "fullstack-vite-glue/vite";

export default defineConfig(({ mode }) => ({
  plugins: [fullViteGluePlugin(loadEnv(mode, import.meta.dirname, "VITE_"))],
}));
