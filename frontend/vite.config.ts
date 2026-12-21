import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = "/yalda-party/";

export default defineConfig({
  plugins: [react()],
  base,
  server: { port: 5173, host: true },
  build: { outDir: "dist", sourcemap: false },
});
