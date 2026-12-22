import { join } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

// From dist/database/ (the compiled app) to the drizzle/ folder next to dist/.
const MIGRATIONS_FOLDER = join(import.meta.dirname, '../../drizzle');

export const runMigrations = async (databaseUrl: string): Promise<void> => {
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    await migrate(drizzle({ client: pool }), {
      migrationsFolder: MIGRATIONS_FOLDER,
    });
  } finally {
    await pool.end();
  }
};
