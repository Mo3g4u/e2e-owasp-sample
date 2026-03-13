# Playwright + OWASP ZAP 検証プロジェクト

Playwright で E2E テストを作成し、そのシナリオをそのまま OWASP ZAP の脆弱性診断に流用できるか検証するためのプロジェクトです。

題材として Next.js の Todo アプリを使用しています。

## 構成

```
Frontend:  Next.js 14 (App Router) + TypeScript + Tailwind CSS
Backend:   FastAPI (Python) + SQLAlchemy ORM
Database:  MySQL 8.0
Infra:     Docker Compose
E2E:       Playwright (12 シナリオ)
Security:  OWASP ZAP (Docker)
```

## セットアップ

### 1. バックエンド起動（Docker）

```bash
docker compose up -d
```

MySQL と FastAPI が起動します（`localhost:8000`）。

### 2. フロントエンド起動

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) でアクセスできます。

## E2E テスト

```bash
# ヘッドレス実行
npm test

# ブラウザ表示付き実行
npm run test:headed

# UI モード
npm run test:ui
```

## 脆弱性診断（OWASP ZAP）

```bash
# ZAP をプロキシとして起動
docker run --rm -d --name zap \
  --network e2e-test_default -p 8080:8080 \
  ghcr.io/zaproxy/zaproxy:stable \
  zap.sh -daemon -host 0.0.0.0 -port 8080 \
  -config 'api.disablekey=true'

# E2E テストを ZAP プロキシ経由で実行
HTTP_PROXY=http://localhost:8080 npx playwright test

# アクティブスキャン
curl "http://localhost:8080/JSON/ascan/action/scan/?url=http://backend:8000&recurse=true"

# レポート取得
curl "http://localhost:8080/OTHER/core/other/htmlreport/" > zap-report.html
```

## ディレクトリ構成

```
├── src/                  # Next.js フロントエンド
│   ├── app/              #   App Router ページ
│   ├── components/       #   React コンポーネント
│   ├── hooks/            #   カスタムフック（API 通信）
│   └── types/            #   TypeScript 型定義
├── backend/              # FastAPI バックエンド
│   └── app/              #   main.py, models.py, schemas.py, database.py
├── e2e/                  # Playwright E2E テスト
│   └── todo.spec.ts      #   12 テストシナリオ
├── docs/                 # ドキュメント
│   ├── task.md           #   タスク記録
│   ├── e2e-testing.md    #   E2E テスト詳細
│   ├── blog-article.md   #   ブログ記事
│   └── zap-report.html   #   ZAP レポート
├── docker-compose.yml    # MySQL + FastAPI
└── playwright.config.ts  # Playwright 設定
```

## 技術スタック

| レイヤー | 技術 |
|----------|------|
| フロントエンド | Next.js 14, React 18, TypeScript, Tailwind CSS |
| バックエンド | FastAPI, SQLAlchemy, Pydantic, PyMySQL |
| データベース | MySQL 8.0 |
| E2E テスト | Playwright |
| 脆弱性診断 | OWASP ZAP |
| インフラ | Docker Compose |
