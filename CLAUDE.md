# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # 開発サーバー起動 (http://localhost:3000)
npm run build    # プロダクションビルド
npm run start    # ビルド後のサーバー起動
npm run lint     # Next.js lint実行
```

テストフレームワークは未導入。

## Architecture

Next.js 14 (App Router) + TypeScript + Tailwind CSS のクライアントサイドTodoアプリ。バックエンドAPIなし、データはlocalStorage (`todo-app-items`) に永続化。

### 構成

- `src/types/todo.ts` — `Todo` 型と `Filter` 型の定義（全コンポーネント・hooksで共有）
- `src/hooks/useTodos.ts` — Todo状態管理の中核。CRUD操作とlocalStorage同期をカスタムフックに集約。SSR対策として `hydrated` フラグでクライアント側の初期化を制御
- `src/components/TodoList.tsx` — メインコンテナ。`useTodos` hookを利用し、フィルタリングロジック・子コンポーネントの統合を担当
- `src/components/TodoInput.tsx`, `TodoItem.tsx`, `TodoFilter.tsx` — プレゼンテーションコンポーネント（propsでデータ・コールバック受取）

### スタイリング

ダークテーマ固定。CSS変数（`--bg`, `--surface`, `--accent` 等）を `globals.css` の `:root` で定義し、Tailwind内で `var()` 参照。フォントは Google Fonts の Outfit。

### パスエイリアス

`@/*` → `./src/*` (tsconfig.json)
