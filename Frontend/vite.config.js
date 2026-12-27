import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.join(frontendRoot, "src"),
  publicDir: path.join(frontendRoot, "public"),
  build: {
    outDir: path.join(frontendRoot, "dist"),
    emptyOutDir: true,
  },
  plugins: [react()],
});
