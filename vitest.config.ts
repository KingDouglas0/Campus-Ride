import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "tests/", "*.config.*", "**/*.d.ts"],
    },
    globals: true,
  },
  resolve: {
    alias: {
      "@campus-ride/types": path.resolve(__dirname, "packages/shared-types/src"),
      "@campus-ride/utils": path.resolve(__dirname, "packages/shared-utils/src"),
      "@campus-ride/constants": path.resolve(__dirname, "packages/shared-constants/src"),
      "@campus-ride/api": path.resolve(__dirname, "packages/shared-api/src"),
      "@campus-ride/ui": path.resolve(__dirname, "packages/shared-ui/src"),
    },
  },
  // Fix CJS module resolution for workspaces
  server: {
    fs: {
      allow: [".."],
    },
  },
});