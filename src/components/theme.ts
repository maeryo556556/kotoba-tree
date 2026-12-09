import type { Category } from '../domain/categories';

export const colors = {
  background: '#F7F5EF',
  surface: '#FFFFFF',
  text: '#2B2A26',
  muted: '#77736A',
  border: '#DDD8CC',
  primary: '#3F7D4E',
  primaryText: '#FFFFFF',
  danger: '#B8423A',
  chip: '#ECE8DD',
};

export const treeColors = {
  bark: '#7A5537',
  soil: '#8B6A4A',
  soilDark: '#6E5238',
  seed: '#C79A5B',
  leafVein: 'rgba(255, 255, 255, 0.45)',
};

/** Leaf colour for each category's branch. */
export const categoryColors: Record<Category, string> = {
  '日常・暮らし': '#6BAF5A',
  '仕事・ビジネス': '#2F7A5C',
  'IT・テクノロジー': '#3A9A9A',
  '学術・教養': '#7A8F2E',
  '医療・健康': '#9BCB6B',
  '法律・制度': '#4E6B4A',
  '経済・金融': '#B8B23A',
  '文化・芸術': '#D08A3C',
  '自然・科学': '#1F8F4E',
  'その他': '#8FA37A',
};
