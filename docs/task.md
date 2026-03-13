# タスク依頼内容

## 依頼 1: Todo アプリの構築

### 概要

Next.js で簡単な Todo アプリを構築する。

### 要件

- **UI**: モダンな感じ
- **データ保存**: ブラウザのローカル（ローカルストレージ）に保存

### 実装済み内容

- Next.js 14（App Router）＋ TypeScript ＋ Tailwind CSS によるプロジェクト構成
- モダンな UI（ダークテーマ、Outfit フォント、角丸・カード風レイアウト）
- Todo の追加・完了トグル・削除
- フィルター（すべて / 未完了 / 完了）と件数表示
- 完了済みの一括削除（「完了を削除」）
- ローカルストレージへの自動保存・復元（キー: `todo-app-items`）

---

## 依頼 2: Playwright で E2E テストの導入

### 概要

Playwright を使って Todo アプリの E2E テストを導入する。

### 実施内容

- `@playwright/test` のセットアップ（Chromium）
- テストケース 12 件の作成（追加・トグル・削除・フィルター・一括削除・永続化）
- `package.json` にテスト用スクリプト追加（`test`, `test:ui`, `test:headed`）

### 詳細

`docs/e2e-testing.md` を参照。

---

## 依頼 3: バックエンドを MySQL + Python に変更

### 概要

Todo アプリのデータ保存を localStorage から MySQL に変更する。バックエンドは Python、Docker を使用する。

### 要件

- Docker で MySQL + Python バックエンドを構築
- バックエンドの言語は Python
- フロントエンドは API 経由でデータを取得・更新する
- 既存の E2E テストが引き続き通ること

### 実施内容

#### バックエンド（FastAPI）

- `backend/app/main.py` — FastAPI アプリ（CORS、MySQL 接続リトライ付き）
- `backend/app/models.py` — SQLAlchemy Todo モデル（UUID 主キー）
- `backend/app/schemas.py` — Pydantic リクエスト/レスポンススキーマ
- `backend/app/database.py` — DB 接続設定
- `backend/Dockerfile` — Python 3.11-slim ベース

#### API エンドポイント

| メソッド | パス | 用途 |
|---------|------|------|
| GET | `/api/todos` | 全件取得 |
| POST | `/api/todos` | 作成 |
| PATCH | `/api/todos/{id}/toggle` | 完了トグル |
| DELETE | `/api/todos/{id}` | 1 件削除 |
| DELETE | `/api/todos/completed` | 完了済み一括削除 |
| DELETE | `/api/todos` | 全件削除（テスト用） |

#### Docker 構成

- `docker-compose.yml` — MySQL 8.0 + FastAPI の 2 サービス構成
- MySQL は healthcheck 付き、バックエンドは `depends_on: service_healthy` で起動順制御

#### フロントエンド変更

- `src/hooks/useTodos.ts` — localStorage → `fetch` による API 呼び出しに全面書き換え
- `next.config.js` — `/api/*` を `localhost:8000` にプロキシする rewrites 追加
- `src/app/page.tsx` — 説明文を「MySQL データベースに保存」に変更

#### E2E テスト変更

- `beforeEach` を `localStorage.clear()` → API 全件削除（`DELETE /api/todos`）に変更
- DB 共有のため直列実行（`test.describe.configure({ mode: "serial" })`）
- API の非同期性に対応するため、各操作後に UI 反映を `await expect` で待機

### 起動方法

```bash
docker compose up -d   # MySQL + FastAPI を起動
npm run dev            # Next.js 開発サーバー起動
npm test               # E2E テスト実行
```

---

## 依頼 4: OWASP ZAP で脆弱性診断

### 概要

Playwright E2E シナリオと OWASP ZAP を組み合わせて脆弱性診断を実施する。

### 実施内容

- OWASP ZAP 2.17.0 を Docker で起動し、バックエンド API に対して自動スキャン（Spider + Active Scan）を実行
- 手動で SQL インジェクション、XSS、CORS、認証・認可、セキュリティヘッダー等を検証
- Playwright E2E テストを ZAP プロキシ経由で実行し、実ユーザー操作のトラフィックを分析

### 主な検出事項

| リスク | 件数 | 主な内容 |
|--------|------|----------|
| High | 1 | 認証・認可なし（全 API エンドポイントが無認証でアクセス可能） |
| Medium | 4 | CSP 未設定、クリックジャッキング対策なし、SRI なし、Stored XSS 可能性 |
| Low | 3 | X-Content-Type-Options なし、外部 JS 読み込み、サーバー情報露出 |
| Informational | 3 | API ドキュメント公開、OpenAPI スキーマ公開、大量ペイロード受入 |

### 安全だった項目

- **SQL インジェクション**: SQLAlchemy ORM のパラメータバインディングにより安全
- **Mass Assignment**: Pydantic スキーマが不要なフィールドを無視
- **CORS**: 不正オリジンを正しくブロック

### 詳細

`docs/vulnerability-testing.md` を参照。ZAP HTML レポートは `docs/zap-report.html`。
