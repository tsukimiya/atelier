# Atelier — SDプロンプトビルダー & 画像生成ツール

Stable Diffusion のプロンプトをタグ選択で構築し、リモートの A1111/Forge/Reforge API で画像を生成するモダンなWebアプリです。

## 機能

- **ジャンル別タグ選択**（21ジャンル）と重み調整
- **自動プロンプト組み立て**（6セクション：品質・キャラクター・衣装・環境・ポーズ・R18）
- **手動プロンプト編集**（重複削除・正規化・コピー）
- **txt2img 画像生成**と進捗ポーリング
- **LoRA管理**（一覧・重み調整・プロンプトへの挿入/削除）
- **モデル切り替え**
- **プリセット**の保存・読み込み・エクスポート・インポート
- **ガチャランダマイズ**（ロック機能付き）
- **Danbooruタグ補完**
- **16軸の双極微調整スライダー**
- **ダークモード**（shadcn/ui）
- **日本語・英語切り替え**（i18n対応）

## セットアップ

```bash
git clone <リポジトリURL>
cd atelier
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開きます。

## CORS設定（必須）

Atelier はブラウザ上で動作し、ローカルまたはリモートの SD WebUI API に直接接続します。そのため、SD WebUI サーバー側で CORS を許可する必要があります。

### A1111 / Forge / ReForge

SD WebUI の起動コマンドに以下のフラグを追加してください：

```bash
--api --cors-allow-origins=http://localhost:5173 --listen
```

リモートからアクセスする場合：

```bash
--api --cors-allow-origins=https://your-domain.com --listen
```

### ComfyUI

v1 では未対応です。

## 接続ガイド

1. SD WebUI が CORS 有効で起動していることを確認（上記参照）
2. ブラウザで Atelier を開く（http://localhost:5173）
3. 画面上部の 🔌 アイコンをクリックして接続パネルを開く
4. SD WebUI の URL を入力（デフォルト: `http://localhost:7860`）
5. **接続テスト** をクリック
6. 緑色のインジケータが表示されれば接続成功。画像生成が可能です。

## トラブルシューティング

### 「CORS blocked」エラー

SD WebUI は起動していますが、CORS が有効になっていません。起動コマンドに `--cors-allow-origins=http://localhost:5173` を追加してください。

### 「サーバーに接続できません」エラー

SD WebUI が起動していないか、URL が間違っています。SD WebUI が起動していること、および URL・ポートが正しいことを確認してください。

### 「認証が必要」エラー

SD WebUI で `--api-auth` が有効になっています。ローカル使用の場合は認証なしで起動するか、認証情報を設定してください。

### 画像が生成されない

SD WebUI のコンソールでエラーを確認してください。モデルがロードされており、VRAM に余裕があることを確認してください。

## 技術スタック

- Vite + React 19 + TypeScript
- shadcn/ui + Tailwind CSS v4
- Zustand（状態管理）+ TanStack Query（API通信）
- React Hook Form + Zod（フォームバリデーション）
- Vitest + Testing Library + MSW（テスト）

## ライセンス

MIT
