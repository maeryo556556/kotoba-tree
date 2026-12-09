import { FALLBACK_CATEGORY, isCategory, type Category } from '../domain/categories';
import type { Word, WordDraft } from '../domain/word';
import type { Db } from './db';

type WordRow = {
  id: number;
  word: string;
  reading: string;
  part_of_speech: string;
  meaning: string;
  category: string;
  created_at: number;
};

const COLUMNS = 'id, word, reading, part_of_speech, meaning, category, created_at';

function toWord(row: WordRow): Word {
  return {
    id: row.id,
    word: row.word,
    reading: row.reading,
    partOfSpeech: row.part_of_speech,
    meaning: row.meaning,
    category: isCategory(row.category) ? row.category : FALLBACK_CATEGORY,
    createdAt: row.created_at,
  };
}

export async function addWord(db: Db, draft: WordDraft, now: number = Date.now()): Promise<Word> {
  const result = await db.runAsync(
    'INSERT INTO words (word, reading, part_of_speech, meaning, category, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [draft.word, draft.reading, draft.partOfSpeech, draft.meaning, draft.category, now],
  );
  return { ...draft, id: result.lastInsertRowId, createdAt: now };
}

export async function updateWord(db: Db, id: number, draft: WordDraft): Promise<void> {
  await db.runAsync(
    'UPDATE words SET word = ?, reading = ?, part_of_speech = ?, meaning = ?, category = ? WHERE id = ?',
    [draft.word, draft.reading, draft.partOfSpeech, draft.meaning, draft.category, id],
  );
}

export async function deleteWord(db: Db, id: number): Promise<void> {
  await db.runAsync('DELETE FROM words WHERE id = ?', [id]);
}

export async function getWord(db: Db, id: number): Promise<Word | null> {
  const row = await db.getFirstAsync<WordRow>(`SELECT ${COLUMNS} FROM words WHERE id = ?`, [id]);
  return row ? toWord(row) : null;
}

export async function countWords(db: Db): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM words', []);
  return row?.count ?? 0;
}

export type WordFilter = {
  category?: Category;
  /** Matches word, reading or meaning. */
  query?: string;
};

function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

/** Newest first. */
export async function listWords(db: Db, filter: WordFilter = {}): Promise<Word[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filter.category) {
    where.push('category = ?');
    params.push(filter.category);
  }
  const query = filter.query?.trim();
  if (query) {
    const pattern = `%${escapeLike(query)}%`;
    where.push("(word LIKE ? ESCAPE '\\' OR reading LIKE ? ESCAPE '\\' OR meaning LIKE ? ESCAPE '\\')");
    params.push(pattern, pattern, pattern);
  }
  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await db.getAllAsync<WordRow>(
    `SELECT ${COLUMNS} FROM words ${whereClause} ORDER BY created_at DESC, id DESC`,
    params,
  );
  return rows.map(toWord);
}
