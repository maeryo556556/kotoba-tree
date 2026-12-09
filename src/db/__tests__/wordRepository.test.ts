import { beforeEach, describe, expect, it } from '@jest/globals';

import type { WordDraft } from '../../domain/word';
import { openTestDb } from '../../testing/nodeSqliteDb';
import type { Db } from '../db';
import { migrate } from '../schema';
import { addWord, countWords, deleteWord, getWord, listWords, updateWord } from '../wordRepository';

const draft = (word: string, overrides: Partial<WordDraft> = {}): WordDraft => ({
  word,
  reading: '',
  partOfSpeech: '名詞',
  meaning: '',
  category: 'その他',
  ...overrides,
});

let db: Db;

beforeEach(async () => {
  db = openTestDb();
  await migrate(db);
});

describe('migrate', () => {
  it('can run again on a migrated database without losing rows', async () => {
    await addWord(db, draft('語彙'));
    await migrate(db);
    expect(await countWords(db)).toBe(1);
  });
});

describe('word repository', () => {
  it('saves every field and reads it back', async () => {
    const saved = await addWord(
      db,
      draft('稟議', { reading: 'りんぎ', meaning: '承認を得ること', category: '仕事・ビジネス' }),
      1_700_000_000_000,
    );
    expect(await getWord(db, saved.id)).toEqual({
      id: saved.id,
      word: '稟議',
      reading: 'りんぎ',
      partOfSpeech: '名詞',
      meaning: '承認を得ること',
      category: '仕事・ビジネス',
      createdAt: 1_700_000_000_000,
    });
  });

  it('counts words', async () => {
    expect(await countWords(db)).toBe(0);
    await addWord(db, draft('a'));
    await addWord(db, draft('b'));
    expect(await countWords(db)).toBe(2);
  });

  it('updates a word but keeps its registration time', async () => {
    const saved = await addWord(db, draft('冗長'), 100);
    await updateWord(db, saved.id, draft('冗長', { reading: 'じょうちょう', category: '日常・暮らし' }));
    expect(await getWord(db, saved.id)).toMatchObject({
      reading: 'じょうちょう',
      category: '日常・暮らし',
      createdAt: 100,
    });
  });

  it('deletes a word', async () => {
    const saved = await addWord(db, draft('語彙'));
    await deleteWord(db, saved.id);
    expect(await getWord(db, saved.id)).toBeNull();
    expect(await countWords(db)).toBe(0);
  });

  it('lists newest first', async () => {
    await addWord(db, draft('古い'), 1);
    await addWord(db, draft('新しい'), 2);
    expect((await listWords(db)).map((w) => w.word)).toEqual(['新しい', '古い']);
  });

  it('filters by category', async () => {
    await addWord(db, draft('API', { category: 'IT・テクノロジー' }));
    await addWord(db, draft('診断', { category: '医療・健康' }));
    expect((await listWords(db, { category: '医療・健康' })).map((w) => w.word)).toEqual(['診断']);
  });

  it('searches word, reading and meaning', async () => {
    await addWord(db, draft('語彙', { reading: 'ごい' }), 1);
    await addWord(db, draft('稟議', { meaning: '承認を得ること' }), 2);
    await addWord(db, draft('冗長'), 3);
    expect((await listWords(db, { query: 'ごい' })).map((w) => w.word)).toEqual(['語彙']);
    expect((await listWords(db, { query: '承認' })).map((w) => w.word)).toEqual(['稟議']);
    expect((await listWords(db, { query: '  冗  ' })).map((w) => w.word)).toEqual(['冗長']);
  });

  it('treats LIKE wildcards in the query as plain text', async () => {
    await addWord(db, draft('100%'));
    await addWord(db, draft('1000'));
    await addWord(db, draft('a_b'));
    await addWord(db, draft('axb'));
    expect((await listWords(db, { query: '0%' })).map((w) => w.word)).toEqual(['100%']);
    expect((await listWords(db, { query: '_' })).map((w) => w.word)).toEqual(['a_b']);
  });

  it('combines category and search', async () => {
    await addWord(db, draft('サーバー', { category: 'IT・テクノロジー' }));
    await addWord(db, draft('サーバー', { category: 'その他' }));
    const found = await listWords(db, { query: 'サーバ', category: 'IT・テクノロジー' });
    expect(found.map((w) => w.category)).toEqual(['IT・テクノロジー']);
  });
});
