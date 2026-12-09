import type { Category } from './categories';

/** The fields the AI provider fills in for a word. */
export type WordInfo = {
  reading: string;
  partOfSpeech: string;
  meaning: string;
  category: Category;
};

/** A word the user is about to save or is editing. */
export type WordDraft = WordInfo & {
  word: string;
};

export type Word = WordDraft & {
  id: number;
  /** Unix epoch milliseconds. */
  createdAt: number;
};

export function toDraft({ word, reading, partOfSpeech, meaning, category }: Word): WordDraft {
  return { word, reading, partOfSpeech, meaning, category };
}

/** Trims every text field; returns null when the word itself is empty. */
export function normalizeDraft(draft: WordDraft): WordDraft | null {
  const word = draft.word.trim();
  if (word === '') return null;
  return {
    word,
    reading: draft.reading.trim(),
    partOfSpeech: draft.partOfSpeech.trim(),
    meaning: draft.meaning.trim(),
    category: draft.category,
  };
}
