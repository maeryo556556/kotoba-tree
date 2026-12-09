import type { SQLiteBindValue } from 'expo-sqlite';

/** The part of expo-sqlite's SQLiteDatabase the repository uses, so tests can run it on another SQLite. */
export interface Db {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params: SQLiteBindValue[]): Promise<{ lastInsertRowId: number; changes: number }>;
  getFirstAsync<T>(source: string, params: SQLiteBindValue[]): Promise<T | null>;
  getAllAsync<T>(source: string, params: SQLiteBindValue[]): Promise<T[]>;
}
