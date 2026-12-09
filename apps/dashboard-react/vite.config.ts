import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Keep the heavy, rarely-changing vendors out of the app chunk so
        // deploys cache well for returning visitors.
        manualChunks: {
          vendor: ["react", "react-dom", "react-router"],
          charts: ["chart.js", "react-chartjs-2"],
        },
      },
    },
  },
});
