import { describe, expect, it } from '@jest/globals';

import { isCategory } from '../../domain/categories';
import { createMockProvider, mockWordInfo } from '../mockProvider';

describe('mock word info provider', () => {
  it('returns exactly reading, part of speech, meaning and category', async () => {
    const info = await createMockProvider(0).generate('語彙');
    expect(Object.keys(info).sort()).toEqual(['category', 'meaning', 'partOfSpeech', 'reading']);
    expect(info).toEqual({
      reading: 'ごい',
      partOfSpeech: '名詞',
      meaning: 'ある言語や個人が用いる単語の総体。',
      category: '学術・教養',
    });
  });

  it('returns placeholder info for an unknown word', () => {
    const info = mockWordInfo(' 未知語 ');
    expect(info.meaning).toBe('「未知語」の意味（仮）');
    expect(info.partOfSpeech).toBe('名詞');
    expect(isCategory(info.category)).toBe(true);
  });

  it('reads kana words as hiragana', () => {
    expect(mockWordInfo('サーバー').reading).toBe('さーばー');
    expect(mockWordInfo('ことば').reading).toBe('ことば');
  });
});
