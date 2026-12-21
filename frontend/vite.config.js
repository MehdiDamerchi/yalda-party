import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
    plugins: [react()],
    base: "/yalda-party/",
    server: { port: 5173, host: true },
    build: {
        outDir: "dist",
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks: {
                    "react-vendor": ["react", "react-dom", "react-router-dom"],
                    motion: ["framer-motion"],
                    "hafez-data": ["./src/data/hafez/ghazals.json"],
                },
            },
        },
        chunkSizeWarningLimit: 1000,
    },
});
