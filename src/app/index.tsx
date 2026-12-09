import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../components/Button';
import { categoryColors, colors } from '../components/theme';
import { VocabularyTree } from '../components/VocabularyTree';
import { buildTree, stageLabel } from '../domain/tree';
import type { Word } from '../domain/word';
import { listWords } from '../db/wordRepository';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [words, setWords] = useState<Word[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listWords(db).then((found) => {
        if (active) setWords(found);
      });
      return () => {
        active = false;
      };
    }, [db]),
  );

  const tree = useMemo(() => (words ? buildTree(words) : null), [words]);

  return (
    <View style={styles.container}>
      <View style={styles.tree} accessibilityLabel={tree ? `語彙ツリー（${stageLabel(tree.stage)}）` : '語彙ツリー'}>
        {tree ? (
          <VocabularyTree
            tree={tree}
            onPressLeaf={(id) => router.push({ pathname: '/words/[id]', params: { id: String(id) } })}
          />
        ) : null}
      </View>
      {tree ? (
        <View style={styles.legend}>
          {tree.branches.length === 0 ? (
            <Text style={styles.hint}>単語を追加すると芽が出ます</Text>
          ) : (
            tree.branches.map((b) => (
              <View key={b.category} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: categoryColors[b.category] }]} />
                <Text style={styles.legendText}>
                  {b.category} {b.wordCount}
                </Text>
              </View>
            ))
          )}
        </View>
      ) : null}
      <View style={styles.countBox}>
        <Text style={styles.countLabel}>登録した単語{tree ? `・${stageLabel(tree.stage)}` : ''}</Text>
        <Text style={styles.count}>{words?.length ?? '–'}</Text>
      </View>
      <View style={styles.actions}>
        <Button title="単語を追加" onPress={() => router.push('/words/new')} />
        <Button title="単語一覧" variant="secondary" onPress={() => router.push('/words')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  tree: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#EAF2E3',
    overflow: 'hidden',
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 12, rowGap: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: colors.muted },
  hint: { fontSize: 13, color: colors.muted },
  countBox: { alignItems: 'center' },
  countLabel: { color: colors.muted, fontSize: 14 },
  count: { color: colors.text, fontSize: 40, fontWeight: '700' },
  actions: { gap: 12 },
});
