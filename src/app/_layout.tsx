import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { colors } from '../components/theme';
import { migrate } from '../db/schema';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="kotoba-tree.db" onInit={migrate}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'ことばの木' }} />
        <Stack.Screen name="words/index" options={{ title: '単語一覧' }} />
        <Stack.Screen name="words/new" options={{ title: '単語を追加' }} />
        <Stack.Screen name="words/[id]" options={{ title: '単語の詳細' }} />
      </Stack>
    </SQLiteProvider>
  );
}
