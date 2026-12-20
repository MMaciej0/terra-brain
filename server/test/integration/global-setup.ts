import { join } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { getTestDatabaseUrl } from './test-database.js';

export default async function setup() {
  const db = drizzle(getTestDatabaseUrl());

  try {
    const { rows } = await db.$client.query<{ name: string }>(
      'SELECT current_database() AS name',
    );
    const [{ name }] = rows;

    // Tests empty every table, so a wrong URL must never reach the dev or production data.
    if (!name.endsWith('_test')) {
      throw new Error(
        `Refusing to run integration tests on "${name}": its name must end with _test.`,
      );
    }

    await migrate(db, {
      migrationsFolder: join(import.meta.dirname, '../../drizzle'),
    });
  } finally {
    await db.$client.end();
  }
}
