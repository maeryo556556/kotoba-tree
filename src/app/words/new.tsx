import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { wordInfoProvider } from '../../ai';
import { Button } from '../../components/Button';
import { colors } from '../../components/theme';
import { WordForm } from '../../components/WordForm';
import { normalizeDraft, type WordDraft } from '../../domain/word';
import { addWord } from '../../db/wordRepository';

type Phase =
  | { kind: 'input'; error?: string }
  | { kind: 'generating'; word: string }
  | { kind: 'review'; draft: WordDraft; saving: boolean; error?: string };

export default function NewWordScreen() {
  const db = useSQLiteContext();
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<Phase>({ kind: 'input' });

  const generate = async () => {
    const word = input.trim();
    if (word === '') return;
    setPhase({ kind: 'generating', word });
    try {
      const info = await wordInfoProvider.generate(word);
      setPhase({ kind: 'review', draft: { word, ...info }, saving: false });
    } catch {
      setPhase({ kind: 'input', error: '生成に失敗しました。もう一度お試しください。' });
    }
  };

  if (phase.kind === 'generating') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.muted}>「{phase.word}」の情報を生成中…</Text>
      </View>
    );
  }

  if (phase.kind === 'review') {
    const save = async () => {
      const draft = normalizeDraft(phase.draft);
      if (!draft) {
        setPhase({ ...phase, error: '単語を入力してください。' });
        return;
      }
      setPhase({ ...phase, saving: true, error: undefined });
      try {
        await addWord(db, draft);
        router.back();
      } catch {
        setPhase({ ...phase, saving: false, error: '保存に失敗しました。' });
      }
    };
    return (
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.muted}>内容を確認して、必要なら直してから保存してください。</Text>
        <WordForm draft={phase.draft} onChange={(draft) => setPhase({ ...phase, draft })} />
        {phase.error ? <Text style={styles.error}>{phase.error}</Text> : null}
        <Button title="保存" onPress={save} disabled={phase.saving} />
        <Button
          title="入力に戻る"
          variant="secondary"
          onPress={() => setPhase({ kind: 'input' })}
          disabled={phase.saving}
        />
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>覚えたい単語</Text>
      <TextInput
        accessibilityLabel="覚えたい単語"
        value={input}
        onChangeText={setInput}
        onSubmitEditing={generate}
        placeholder="例: 語彙"
        returnKeyType="done"
        autoFocus
        style={styles.input}
      />
      {phase.error ? <Text style={styles.error}>{phase.error}</Text> : null}
      <Button title="生成する" onPress={generate} disabled={input.trim() === ''} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  label: { color: colors.muted, fontSize: 14 },
  muted: { color: colors.muted },
  error: { color: colors.danger },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: colors.text,
  },
});
