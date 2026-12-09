import type { WordInfo } from '../domain/word';
import type { WordInfoProvider } from './provider';

const SAMPLES: Record<string, WordInfo> = {
  語彙: {
    reading: 'ごい',
    partOfSpeech: '名詞',
    meaning: 'ある言語や個人が用いる単語の総体。',
    category: '学術・教養',
  },
  稟議: {
    reading: 'りんぎ',
    partOfSpeech: '名詞',
    meaning: '担当者が案を作成し、関係者に回して承認を得ること。',
    category: '仕事・ビジネス',
  },
  冗長: {
    reading: 'じょうちょう',
    partOfSpeech: '形容動詞',
    meaning: '無駄が多く、長たらしいこと。',
    category: '日常・暮らし',
  },
};

const KATAKANA_START = 0x30a1;
const KATAKANA_END = 0x30f6;
const KANA_OFFSET = 0x60;

function toHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (ch) => {
    const code = ch.charCodeAt(0);
    return code >= KATAKANA_START && code <= KATAKANA_END
      ? String.fromCharCode(code - KANA_OFFSET)
      : ch;
  });
}

const KANA_ONLY = /^[ぁ-ゖァ-ヺー]+$/;

/** Returns placeholder info without calling any API. */
export function mockWordInfo(word: string): WordInfo {
  const trimmed = word.trim();
  const sample = SAMPLES[trimmed];
  if (sample) return sample;
  return {
    reading: KANA_ONLY.test(trimmed) ? toHiragana(trimmed) : '',
    partOfSpeech: '名詞',
    meaning: `「${trimmed}」の意味（仮）`,
    category: 'その他',
  };
}

export function createMockProvider(delayMs = 600): WordInfoProvider {
  return {
    async generate(word) {
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
      return mockWordInfo(word);
    },
  };
}
