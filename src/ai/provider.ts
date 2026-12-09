import type { WordInfo } from '../domain/word';

/**
 * Generates a word's reading, part of speech, meaning and category.
 * The app talks to AI only through this interface, so a real API client can replace the mock.
 */
export interface WordInfoProvider {
  generate(word: string): Promise<WordInfo>;
}
