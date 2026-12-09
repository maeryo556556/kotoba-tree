import type { Db } from './db';

const MIGRATIONS: readonly string[] = [
  `CREATE TABLE words (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    word TEXT NOT NULL,
    reading TEXT NOT NULL,
    part_of_speech TEXT NOT NULL,
    meaning TEXT NOT NULL,
    category TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX words_category ON words (category);
  CREATE INDEX words_created_at ON words (created_at);`,
];

/** Applies every migration newer than the database's user_version. Safe to run on each launch. */
export async function migrate(db: Db): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  const current = row?.user_version ?? 0;
  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.execAsync(`BEGIN; ${MIGRATIONS[version]} PRAGMA user_version = ${version + 1}; COMMIT;`);
  }
}
