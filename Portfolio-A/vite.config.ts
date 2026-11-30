import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * NOTE: `vite-plugin-singlefile` was removed here on purpose.
 *
 * With three.js the single-file build inlined to ~1.32 MB of HTML, which the
 * browser must download and parse before anything paints. A normal bundle with
 * the 3D stage in its own lazily-loaded chunk paints the DOM shell first.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three", "@react-three/fiber", "@react-three/drei"],
        },
      },
    },
  },
  server: { port: 5173 },
  preview: { port: 5173 },
});
