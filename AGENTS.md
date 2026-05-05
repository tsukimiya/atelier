# AGENTS.md — atelier

## プロジェクト概要

**atelier** は Stable Diffusion WebUI（A1111 / Forge / ReForge）向けのプロンプトビルダー＆画像生成フロントエンドアプリケーションです。

- ジャンルベースのタグ選択と重み付け
- タグからの自動プロンプト組み立て
- txt2img 画像生成と進捗ポーリング
- LoRA / モデル管理、プリセット保存
- ガチャランダマイズ（ロック機構付き）
- 日本語・英語 i18n 対応

## 技術構成

| レイヤー | 技術 |
|---|---|
| ビルドツール | Vite 8 |
| フレームワーク | React 19 + TypeScript ~6.0 |
| スタイリング | Tailwind CSS v4 + shadcn/ui |
| 状態管理 | Zustand（クライアント状態） |
| サーバー状態 | TanStack Query (React Query) v5 |
| フォーム | React Hook Form + Zod |
| テスト | Vitest + Testing Library + MSW |
| ルーティング | TanStack Router v1 |
| i18n | react-i18next |

### 重要な設定

- `base: '/atelier/'` — 本番では `/atelier/` パス下で配信される
- エイリアス: `@/` → `./src/`
- shadcn/ui は `cssVariables: true` で動作（`tailwind.config.js` + `src/index.css` でテーマ変数を定義）

## ディレクトリ構成とアーキテクチャ

```
src/
├── app/                 # アプリケーション層（providers, layout, routing）
│   ├── providers.tsx    # QueryClient, SDApiProvider, .dark クラス
│   ├── layout.tsx       # 3カラムレイアウト（sidebar, main, settings）
│   └── App.tsx
├── features/            # 機能単位モジュール（Feature-Sliced Design）
│   ├── connection/      # WebUI 接続設定、API クライアント
│   ├── generation/      # 生成設定フォーム、ペイロード構築、生成フック
│   ├── gallery/         # 画像プレビュー、履歴管理
│   ├── tags/            # ジャンルサイドバー、タグ選択
│   ├── gacha/           # ガチャパネル
│   ├── prompt/          # プロンプトビルダー
│   ├── models/          # モデル・LoRA 選択
│   ├── presets/         # プリセット管理
│   └── finetune/        # 微調整スライダー
├── shared/              # 横断的な共有モジュール
│   ├── ui/              # shadcn/ui コンポーネント（components/, form.tsx など）
│   ├── lib/             # ユーティリティ（cn など）
│   ├── types/           # API 型定義（sd-api.ts）
│   └── hooks/           # 共通カスタムフック
├── i18n/                # 翻訳ファイル（ja.json, en.json）
├── mocks/               # MSW ハンドラ（テスト用）
├── test/                # テストセットアップ
├── index.css            # Tailwind v4 エントリ＋テーマ変数
└── main.tsx             # React エントリ（.dark クラス付与）
```

### 設計方針

- **Feature-based**: 機能ごとに `components/`, `hooks/`, `store/`, `utils/` を持つ
- **API クライアント**: `features/connection/api/client.ts` で SD WebUI REST API をラップ
- **Store**: Zustand + persist ミドルウェアでローカルストレージ永続化
- **shadcn/ui**: `components.json` の aliases に従い、`@/shared/ui/components/` 配下に配置

## 開発・ビルドコマンド

```bash
# 開発サーバー起動（http://localhost:5173）
npm run dev

# 本番ビルド
npm run build          # tsc + vite build

# プレビュー
npm run preview

# リント
npm run lint

# テスト
npm run test           # vitest run
```

## 既知の問題と注意点

### CORS（必須）

ブラウザから別オリジンの SD WebUI API にアクセスするため、**WebUI サーバー側で CORS を有効化する必要があります**。

```bash
# ローカル開発時
--api --cors-allow-origins=http://localhost:5173 --listen

# 本番ドメイン
--api --cors-allow-origins=https://your-domain.com --listen
```

### テーマ変数

shadcn/ui のコンポーネントは CSS カスタムプロパティ（`--popover`, `--primary` など）に依存しています。`src/index.css` に `@theme` ブロックと `:root`/`.dark` 変数定義が必要です。欠落するとドロップダウンなどが透明になります。

### URL 正規化

接続テストや API 呼び出しで、末尾 `/` の有無によりダブルスラッシュ（`//sdapi/`）が発生する可能性があります。`createSDApiClient` と `useConnectionTest` では `baseUrl.endsWith('/')` の正規化を行っています。

### ポート番号

README では `localhost:5173` と記載されていますが、実際の dev サーバーは `vite.config.ts` の設定により `5174` になることがあります。CORS 設定は実際のポートに合わせてください。

## コーディング規約

- **言語**: TypeScript（厳格な型チェック）
- **スタイル**: Tailwind CSS ユーティリティクラス。shadcn/ui のデザインシステムに従う
- **命名**: React コンポーネントは PascalCase、フックは camelCase で `use` プレフィックス
- **i18n**: ユーザー向けテキストは `t('key')` で翻訳。デフォルト値を第2引数に指定
- **状態**: サーバー状態は TanStack Query、クライアント状態は Zustand
- **API**: `fetch` を直接使用。エラーハンドリングは `ApiError` クラスで統一

## 外部依存・連携先

- **Stable Diffusion WebUI / Forge / ReForge** — `/sdapi/v1/*` REST API
- **ComfyUI** — v1 では未対応
