import { drizzle } from 'drizzle-orm/node-postgres';
import { afterAll, beforeEach } from 'vitest';

// Compose sets TEST_DATABASE_URL only in the server container, so integration tests run there:
// `docker compose -f docker-compose-dev.yml exec server pnpm test:integration`.
export const getTestDatabaseUrl = () => {
  const url = process.env.TEST_DATABASE_URL;

  if (!url) {
    throw new Error(
      'TEST_DATABASE_URL is not set. Run integration tests inside the server container.',
    );
  }

  return url;
};

/** A Drizzle client on the test database, with every table emptied before each test. */
export const useTestDatabase = () => {
  const db = drizzle(getTestDatabaseUrl());

  beforeEach(async () => {
    const { rows } = await db.$client.query<{ tablename: string }>(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public'",
    );

    if (rows.length > 0) {
      const tables = rows.map(({ tablename }) => `"${tablename}"`).join(', ');
      await db.$client.query(
        `TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`,
      );
    }
  });

  afterAll(async () => {
    await db.$client.end();
  });

  return db;
};
