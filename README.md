# kotoba-tree
ことばの木 — 単語を登録して育てる語彙アプリ

Expo SDK 58 / React Native / TypeScript / expo-router。単語は expo-sqlite に保存します。

## 開発

```bash
npm install
npx expo start      # 開発サーバー
npx expo lint       # lint
npx tsc --noEmit    # 型チェック
npm test            # テスト
```

## 構成

- `src/app/` — 画面（expo-router）: ホーム（語彙ツリー）、単語追加、一覧、単語詳細
- `src/domain/` — 単語の型、固定 10 カテゴリ、語彙ツリーの生成ロジック（`tree.ts`。単語データから木の形を決定的に計算する）
- `src/ai/` — 読み・品詞・意味・カテゴリを生成するプロバイダのインターフェースと、当面使うモック実装
- `src/db/` — SQLite のスキーマ（マイグレーション）と単語リポジトリ
- `src/components/` — 画面で共有する部品。`VocabularyTree` は `tree.ts` の計算結果を react-native-svg で描く

リポジトリのテストは Node 組み込みの `node:sqlite` をインメモリで使い、実際の SQL を実行して検証します。
