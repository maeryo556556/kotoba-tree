import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { WordDraft } from '../domain/word';
import { CategoryChips } from './CategoryChips';
import { colors } from './theme';

type Props = {
  draft: WordDraft;
  onChange: (draft: WordDraft) => void;
};

type TextField = Exclude<keyof WordDraft, 'category'>;

const FIELDS: { key: TextField; label: string; multiline?: boolean }[] = [
  { key: 'word', label: '単語' },
  { key: 'reading', label: '読み' },
  { key: 'partOfSpeech', label: '品詞' },
  { key: 'meaning', label: '意味', multiline: true },
];

/** The editable card for a word's fields. */
export function WordForm({ draft, onChange }: Props) {
  return (
    <View style={styles.card}>
      {FIELDS.map(({ key, label, multiline }) => (
        <View key={key} style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            accessibilityLabel={label}
            value={draft[key]}
            onChangeText={(text) => onChange({ ...draft, [key]: text })}
            multiline={multiline}
            style={[styles.input, multiline && styles.multiline]}
          />
        </View>
      ))}
      <View style={styles.field}>
        <Text style={styles.label}>カテゴリ</Text>
        <CategoryChips wrap selected={draft.category} onSelect={(category) => onChange({ ...draft, category })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 14,
  },
  field: { gap: 6 },
  label: { color: colors.muted, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
});
