import { createMockProvider } from './mockProvider';
import type { WordInfoProvider } from './provider';

export type { WordInfoProvider } from './provider';

// Real API integration is a separate issue; until then every screen uses the mock.
export const wordInfoProvider: WordInfoProvider = createMockProvider();
