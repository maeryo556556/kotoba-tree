import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { colors } from '../components/theme';
import { countWords } from '../db/wordRepository';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [count, setCount] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      countWords(db).then((n) => {
        if (active) setCount(n);
      });
      return () => {
        active = false;
      };
    }, [db]),
  );

  return (
    <View style={styles.container}>
      {/* The vocabulary tree itself is issue #2. */}
      <View style={styles.tree} accessibilityLabel="語彙ツリー（準備中）">
        <Text style={styles.treeIcon}>🌳</Text>
        <Text style={styles.treeNote}>ここに語彙の木が育ちます</Text>
      </View>
      <View style={styles.countBox}>
        <Text style={styles.countLabel}>登録した単語</Text>
        <Text style={styles.count}>{count ?? '–'}</Text>
      </View>
      <View style={styles.actions}>
        <Button title="単語を追加" onPress={() => router.push('/words/new')} />
        <Button title="単語一覧" variant="secondary" onPress={() => router.push('/words')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 24 },
  tree: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    gap: 8,
  },
  treeIcon: { fontSize: 96 },
  treeNote: { color: colors.muted },
  countBox: { alignItems: 'center' },
  countLabel: { color: colors.muted, fontSize: 14 },
  count: { color: colors.text, fontSize: 48, fontWeight: '700' },
  actions: { gap: 12 },
});
