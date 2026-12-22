import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { readFileSync, readdirSync } from "node:fs";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      protocol: "ws",
      host: "localhost",
      port: 8080,
    },
  },
  plugins: [
    react(), mode === "development" && componentTagger(),
    {
      name: "serve-local-vision-runtime",
      apply: "build" as const,
      generateBundle(this: import("rollup").PluginContext) {
        const dir = path.resolve(__dirname, "node_modules/@mediapipe/tasks-vision/wasm");
        for (const name of readdirSync(dir)) {
          if (!/\.(js|wasm)$/.test(name)) continue;
          this.emitFile({ type: "asset", fileName: "vision/0.10.14/" + name, source: readFileSync(path.join(dir, name)) });
        }
      },
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy vendors into cacheable chunks so the main bundle stays small.
        // TensorFlow (proctoring) is by far the largest — it only loads when a
        // proctored page (assessment/voice interview) is visited.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("monaco-editor")) return "vendor-monaco";
          if (id.includes("@tensorflow")) return "vendor-tensorflow";
          if (id.includes("firebase")) return "vendor-firebase";
          if (id.includes("pdfjs-dist") || id.includes("mammoth")) return "vendor-docs";
          if (id.includes("@deepgram")) return "vendor-deepgram";
          if (id.includes("recharts") || id.includes("d3-") || id.includes("victory-vendor")) {
            return "vendor-charts";
          }
          return undefined;
        },
      },
    },
  },
}));
