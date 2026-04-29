import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /^@\/src\/(.*)$/,
        replacement: `${fileURLToPath(new URL("./src/", import.meta.url))}$1`,
      },
      {
        find: /^@\/app\/(.*)$/,
        replacement: `${fileURLToPath(new URL("./app/", import.meta.url))}$1`,
      },
      {
        find: /^@\/components\/(.*)$/,
        replacement: `${fileURLToPath(new URL("./src/components/", import.meta.url))}$1`,
      },
      {
        find: /^@\/lib\/(.*)$/,
        replacement: `${fileURLToPath(new URL("./src/lib/", import.meta.url))}$1`,
      },
    ],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
  },
});
