import { defineConfig } from "vitest/config";
import path from "path";
const templateRoot = path.resolve(import.meta.dirname);
var stdin_default = defineConfig({
  root: templateRoot,
  resolve: {
    alias: {
      "@": path.resolve(templateRoot, "client", "src"),
      "@shared": path.resolve(templateRoot, "shared"),
      "@assets": path.resolve(templateRoot, "attached_assets"),
    },
  },
  test: {
    environment: "node",
    include: [
      "server/**/*.test.ts",
      "server/**/*.spec.ts",
      "server/**/*.test.js",
      "server/**/*.spec.js",
      "tests/**/*.test.js",
      "tests/**/*.spec.js",
    ],
  },
});
export { stdin_default as default };
