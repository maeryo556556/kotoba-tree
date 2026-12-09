/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteBindValue } from 'expo-sqlite';

import type { Db } from '../db/db';

function toInput(values: SQLiteBindValue[]): SQLInputValue[] {
  return values.map((value) => {
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value instanceof ArrayBuffer) return new Uint8Array(value);
    return value;
  });
}

/** An in-memory SQLite (Node's built-in) behind the same interface the app gets from expo-sqlite. */
export function openTestDb(): Db {
  const sqlite = new DatabaseSync(':memory:');
  return {
    async execAsync(source) {
      sqlite.exec(source);
    },
    async runAsync(source, params) {
      const result = sqlite.prepare(source).run(...toInput(params));
      return { lastInsertRowId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    async getFirstAsync<T>(source: string, params: SQLiteBindValue[]) {
      return (sqlite.prepare(source).get(...toInput(params)) as T | undefined) ?? null;
    },
    async getAllAsync<T>(source: string, params: SQLiteBindValue[]) {
      return sqlite.prepare(source).all(...toInput(params)) as T[];
    },
  };
}
