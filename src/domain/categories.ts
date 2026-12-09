export const CATEGORIES = [
  '日常・暮らし',
  '仕事・ビジネス',
  'IT・テクノロジー',
  '学術・教養',
  '医療・健康',
  '法律・制度',
  '経済・金融',
  '文化・芸術',
  '自然・科学',
  'その他',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const FALLBACK_CATEGORY: Category = 'その他';

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value);
}
