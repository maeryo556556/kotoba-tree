import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components/Button';
import { confirm } from '../../components/confirm';
import { colors } from '../../components/theme';
import { WordForm } from '../../components/WordForm';
import { normalizeDraft, toDraft, type Word, type WordDraft } from '../../domain/word';
import { deleteWord, getWord, updateWord } from '../../db/wordRepository';

type State =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'view'; word: Word }
  | { kind: 'edit'; word: Word; draft: WordDraft; error?: string };

const dateFormat = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium', timeStyle: 'short' });

export default function WordDetailScreen() {
  const db = useSQLiteContext();
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [busy, setBusy] = useState(false);
  const navigation = useNavigation();
  const editing = state.kind === 'edit';

  useEffect(() => {
    navigation.setOptions({ title: editing ? '単語を編集' : '単語の詳細' });
  }, [navigation, editing]);

  useEffect(() => {
    let active = true;
    (Number.isInteger(id) ? getWord(db, id) : Promise.resolve(null)).then((word) => {
      if (active) setState(word ? { kind: 'view', word } : { kind: 'missing' });
    });
    return () => {
      active = false;
    };
  }, [db, id]);

  if (state.kind === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (state.kind === 'missing') {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>この単語は見つかりません。</Text>
      </View>
    );
  }

  const remove = async () => {
    const ok = await confirm('単語を削除', `「${state.word.word}」を削除しますか？`, '削除');
    if (!ok) return;
    setBusy(true);
    await deleteWord(db, state.word.id);
    router.back();
  };

  if (state.kind === 'edit') {
    const save = async () => {
      const draft = normalizeDraft(state.draft);
      if (!draft) {
        setState({ ...state, error: '単語を入力してください。' });
        return;
      }
      setBusy(true);
      try {
        await updateWord(db, state.word.id, draft);
        setState({ kind: 'view', word: { ...state.word, ...draft } });
      } catch {
        setState({ ...state, error: '保存に失敗しました。' });
      } finally {
        setBusy(false);
      }
    };
    return (
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <WordForm draft={state.draft} onChange={(draft) => setState({ ...state, draft })} />
        {state.error ? <Text style={styles.error}>{state.error}</Text> : null}
        <Button title="保存" onPress={save} disabled={busy} />
        <Button
          title="キャンセル"
          variant="secondary"
          onPress={() => setState({ kind: 'view', word: state.word })}
          disabled={busy}
        />
      </ScrollView>
    );
  }

  const { word } = state;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.word}>{word.word}</Text>
        {word.reading ? <Text style={styles.reading}>{word.reading}</Text> : null}
        <Detail label="品詞" value={word.partOfSpeech} />
        <Detail label="意味" value={word.meaning} />
        <Detail label="カテゴリ" value={word.category} />
        <Detail label="登録日時" value={dateFormat.format(new Date(word.createdAt))} />
      </View>
      <Button title="編集" onPress={() => setState({ kind: 'edit', word, draft: toDraft(word) })} disabled={busy} />
      <Button title="削除" variant="danger" onPress={remove} disabled={busy} />
    </ScrollView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { color: colors.muted },
  error: { color: colors.danger },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    gap: 12,
    marginBottom: 8,
  },
  word: { fontSize: 28, fontWeight: '700', color: colors.text },
  reading: { fontSize: 15, color: colors.muted, marginTop: -8 },
  detail: { gap: 2 },
  detailLabel: { fontSize: 12, color: colors.muted },
  detailValue: { fontSize: 16, color: colors.text },
});
