import { defineConfig } from "vite";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@core": path.resolve(__dirname, "src/core"),
      "@world": path.resolve(__dirname, "src/world"),
      "@vehicles": path.resolve(__dirname, "src/vehicles"),
      "@character": path.resolve(__dirname, "src/character"),
      "@rendering": path.resolve(__dirname, "src/rendering"),
      "@ui": path.resolve(__dirname, "src/ui"),
      "@utils": path.resolve(__dirname, "src/utils"),
      "@types": path.resolve(__dirname, "src/types")
    }
  },
  optimizeDeps: {
    exclude: ["@dimforge/rapier3d-compat"]
  },
  server: {
    port: 5173,
    open: true
  },
  build: {
    target: "es2022",
    sourcemap: true
  }
});
