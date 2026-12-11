import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import UnoCSS from "unocss/vite";
import { offlineMhdbSnapshotPlugin } from "./vite-plugin-offline-mhdb";

export default defineConfig({
  plugins: [vue(), UnoCSS(), offlineMhdbSnapshotPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
