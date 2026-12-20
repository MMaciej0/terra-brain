import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['**/*.spec.ts'],
          exclude: [...configDefaults.exclude, '**/*.integration.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['**/*.integration.spec.ts'],
          env: {
            // Inside the server container DATABASE_URL points to the dev database. Override it,
            // so app code used in tests can only reach the test database.
            DATABASE_URL: process.env.TEST_DATABASE_URL ?? '',
          },
          globalSetup: ['./test/integration/global-setup.ts'],
          // Every test empties the tables, so test files must not run at the same time.
          fileParallelism: false,
        },
      },
    ],
  },
});
