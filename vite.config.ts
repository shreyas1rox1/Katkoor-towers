import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  // The router plugin must come before the React plugin. It generates src/routeTree.gen.ts.
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: false }), react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 5173 },
});
