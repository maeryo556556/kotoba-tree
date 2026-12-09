import { describe, expect, it } from '@jest/globals';

import { CATEGORIES, isCategory } from '../categories';
import { normalizeDraft } from '../word';

describe('categories', () => {
  it('are the ten fixed categories', () => {
    expect(CATEGORIES).toHaveLength(10);
    expect(new Set(CATEGORIES).size).toBe(10);
    expect(CATEGORIES.at(-1)).toBe('その他');
  });

  it('rejects anything outside the list', () => {
    expect(isCategory('IT・テクノロジー')).toBe(true);
    expect(isCategory('スポーツ')).toBe(false);
    expect(isCategory(undefined)).toBe(false);
  });
});

describe('normalizeDraft', () => {
  it('trims every text field', () => {
    expect(
      normalizeDraft({
        word: ' 語彙 ',
        reading: ' ごい',
        partOfSpeech: '名詞 ',
        meaning: ' 意味 ',
        category: '学術・教養',
      }),
    ).toEqual({ word: '語彙', reading: 'ごい', partOfSpeech: '名詞', meaning: '意味', category: '学術・教養' });
  });

  it('rejects an empty word', () => {
    expect(
      normalizeDraft({ word: '  ', reading: '', partOfSpeech: '', meaning: '', category: 'その他' }),
    ).toBeNull();
  });
});
