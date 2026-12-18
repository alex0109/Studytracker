import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests of pure client logic (Stuart's state machine, the chat's Markdown); no browser, no Next
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    environment: "node",
  },
});
