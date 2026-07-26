import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    clearMocks: true,
    restoreMocks: true,
    hookTimeout: 120_000,
    testTimeout: 30_000,
  },
});
