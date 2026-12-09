import { Link, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CategoryChips } from '../../components/CategoryChips';
import { colors } from '../../components/theme';
import type { Category } from '../../domain/categories';
import type { Word } from '../../domain/word';
import { listWords } from '../../db/wordRepository';

export default function WordListScreen() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [words, setWords] = useState<Word[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listWords(db, { query, category: category ?? undefined }).then((found) => {
        if (active) setWords(found);
      });
      return () => {
        active = false;
      };
    }, [db, query, category]),
  );

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel="検索"
        value={query}
        onChangeText={setQuery}
        placeholder="単語・読み・意味で検索"
        clearButtonMode="while-editing"
        style={styles.search}
      />
      <View>
        <CategoryChips allowAll selected={category} onSelect={setCategory} />
      </View>
      <FlatList
        data={words ?? []}
        keyExtractor={(word) => String(word.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          words === null ? undefined : (
            <Text style={styles.empty}>
              {query || category ? '条件に合う単語はありません' : 'まだ単語がありません'}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/words/[id]', params: { id: String(item.id) } }} asChild>
            <Pressable style={styles.row}>
              <View style={styles.rowHeader}>
                <Text style={styles.word}>{item.word}</Text>
                {item.reading ? <Text style={styles.reading}>{item.reading}</Text> : null}
              </View>
              <Text style={styles.meaning} numberOfLines={1}>
                {item.meaning}
              </Text>
              <Text style={styles.category}>{item.category}</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: {
    margin: 16,
    marginBottom: 0,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  list: { padding: 16, paddingTop: 4, gap: 10 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  row: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 4,
  },
  rowHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  word: { fontSize: 18, fontWeight: '600', color: colors.text },
  reading: { fontSize: 13, color: colors.muted },
  meaning: { color: colors.text },
  category: { fontSize: 12, color: colors.primary },
});
