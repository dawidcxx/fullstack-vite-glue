import { getConfig } from "fullstack-vite-glue/client";

document.querySelector("#app").textContent =
  getConfig("VITE_APP_NAME") ?? "My app";
