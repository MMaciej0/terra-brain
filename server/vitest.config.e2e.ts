import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? '',
    },
    globalSetup: ['./test/integration/global-setup.ts'],
    fileParallelism: false,
  },
});
