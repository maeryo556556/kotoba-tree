import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CATEGORIES, type Category } from '../domain/categories';
import { colors } from './theme';

type Props<AllowAll extends boolean> = {
  selected: AllowAll extends true ? Category | null : Category;
  onSelect: (category: AllowAll extends true ? Category | null : Category) => void;
  /** Adds a 「すべて」 chip that selects null. */
  allowAll?: AllowAll;
  /** Wraps the chips onto several lines instead of scrolling sideways. */
  wrap?: boolean;
};

export function CategoryChips<AllowAll extends boolean = false>({
  selected,
  onSelect,
  allowAll,
  wrap = false,
}: Props<AllowAll>) {
  const options: (Category | null)[] = allowAll ? [null, ...CATEGORIES] : [...CATEGORIES];
  const chips = options.map((category) => {
    const active = category === selected;
    return (
      <Pressable
        key={category ?? 'all'}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => onSelect(category as Parameters<typeof onSelect>[0])}
        style={[styles.chip, active && styles.active]}>
        <Text style={[styles.label, active && styles.activeLabel]}>{category ?? 'すべて'}</Text>
      </Pressable>
    );
  });
  if (wrap) return <View style={styles.wrap}>{chips}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.chip,
  },
  active: { backgroundColor: colors.primary },
  label: { color: colors.text, fontSize: 14 },
  activeLabel: { color: colors.primaryText, fontWeight: '600' },
});
