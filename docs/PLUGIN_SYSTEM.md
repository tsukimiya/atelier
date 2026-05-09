# Plugin System Architecture

atelier のプラグインシステムの設計と実装を解説する。

## 目次

- [概要](#概要)
- [アーキテクチャ](#アーキテクチャ)
- [モジュール責務](#モジュール責務)
- [データフロー](#データフロー)
- [マージロジック](#マージロジック)
- [型定義](#型定義)
- [今後の拡張可能性](#今後の拡張可能性)

---

## 概要

プラグインシステムは、ユーザーが ZIP ファイル形式でジャンル・タグデータを追加できるようにする仕組みである。

### 設計思想

- **分離されたデータ層**: プラグインデータは IndexedDB に永続化され、アプリのコードと独立している
- **検証重視**: ZIP 解凍時に `@atelier/data` の Zod スキーマで厳密にバリデーションする
- **有効化トグル**: 各プラグインは個別に有効・無効を切り替えられる
- **後勝ちマージ**: 同じジャンルID・カテゴリが複数プラグインにある場合、後に読み込まれたもので上書きする

---

## アーキテクチャ

```
┌─────────────────────────────────────────────────────────────┐
│                        UI Layer                              │
│                   PluginPanel.tsx                            │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │  DropZone   │  │ PluginItem   │  │ Status Display     │  │
│  │ (D&D/Click) │  │ (Toggle/     │  │ (Success/Error)    │  │
│  │             │  │  Uninstall)  │  │                    │  │
│  └──────┬──────┘  └──────────────┘  └────────────────────┘  │
└─────────┼────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                     Parsing Layer                            │
│                    zipParser.ts                              │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ JSZip       │  │ Manifest     │  │ Zod Validation     │  │
│  │ (extract)   │  │ Validation   │  │ (genreDataSchema,  │  │
│  │             │  │              │  │  tagItemSchema,    │  │
│  │             │  │              │  │  presetSchema)     │  │
│  └──────┬──────┘  └──────────────┘  └────────────────────┘  │
└─────────┼────────────────────────────────────────────────────┘
          │ ParsedPlugin
          ▼
┌─────────────────────────────────────────────────────────────┐
│                     State Layer                              │
│                   pluginStore.ts (Zustand)                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ install     │  │ toggle       │  │ computeMerged      │  │
│  │ uninstall   │  │ loadPlugins  │  │ (genres, common)   │  │
│  └──────┬──────┘  └──────────────┘  └────────────────────┘  │
└─────────┼────────────────────────────────────────────────────┘
          │ StoredPlugin
          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Persistence Layer                          │
│                 pluginStorage.ts (IndexedDB)                 │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ savePlugin  │  │ loadPlugins  │  │ deletePlugin       │  │
│  │ updateEnabled│ │ clearAll     │  │                    │  │
│  └─────────────┘  └──────────────┘  └────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### データ変換パイプライン

```
ZIP ファイル
    │
    ▼ (JSZip 解凍)
Raw JSON テキスト
    │
    ▼ (バリデーション)
ParsedPlugin { id, manifest, genres, commonTags, presets }
    │
    ▼ (installPlugin)
StoredPlugin { id, manifest, genres, commonTags, presets, enabled, installedAt }
    │
    ▼ (IndexedDB 永続化)
Browser Storage
    │
    ▼ (loadPlugins 起動時読み込み)
PluginStore { plugins[], mergedGenres[], mergedCommonTags{} }
    │
    ▼ (UI 表示)
PluginPanel
```

---

## モジュール責務

### `zipParser.ts`

**責務**: ZIP ファイルの解凍とバリデーション

- `jszip` ライブラリを使用して ZIP をメモリ上で解凍
- `manifest.json` の必須フィールドを検証（`name`, `version`, `author`, `description`）
- `genres/*.json` を `genreDataSchema` で検証
- `common/*.json` を `tagItemSchema` で検証（配列形式・オブジェクト形式・2段階ネストの3形式に対応）
- `presets.json` を `presetSchema` で検証（完全形式・簡易形式の両方に対応）
- 空文字タグ（`{ "t": "" }`）を自動的にスキップ
- バリデーションエラーを収集して返す

**出力**: `ParseResult`（成功時は `ParsedPlugin`、失敗時はエラーメッセージ配列）

### `pluginStorage.ts`

**責務**: IndexedDB によるプラグインデータの永続化

- `idb-keyval` ライブラリを使用
- 個別キー方式: 各プラグインを `atelier:plugin:{id}` で保存
- ID 一覧管理: `atelier:plugin-ids` キーでインストール済みIDを管理
- CRUD 操作: 保存・読み込み・削除・有効化状態更新・全削除

**特徴**: `zustand/persist` は使用しない。IndexedDB を直接操作することで、大容量データでもパフォーマンスを維持する。

### `pluginStore.ts`

**責務**: Zustand による状態管理とマージ

- プラグイン一覧（`plugins: StoredPlugin[]`）の管理
- 有効プラグインのジャンルをマージ（`mergedGenres: GenreData[]`）
- 有効プラグインのコモンタグをマージ（`mergedCommonTags: Record<string, TagItem[]>`）
- アクション: `installPlugin`, `uninstallPlugin`, `togglePlugin`, `loadPlugins`
- 起動時に自動的に IndexedDB からデータを読み込む

**マージ関数**:
- `computeMergedGenres()`: 有効プラグインのジャンルを収集。同じIDは後勝ち
- `computeMergedCommonTags()`: 有効プラグインのコモンタグを収集。同じカテゴリは後勝ち

### `PluginPanel.tsx`

**責務**: プラグイン管理 UI

- ZIP ドラッグ＆ドロップエリア（クリック選択も対応）
- プラグイン一覧表示（名前、バージョン、作者、説明）
- 有効化トグルスイッチ
- アンインストールボタン
- インストール成功・エラーのステータス表示

---

## データフロー

### インストール時

```
1. ユーザーが ZIP ファイルをドロップ
2. DropZone がファイルを受け取り、handleFile を呼び出す
3. parsePluginZip(file) で ZIP を解凍・バリデーション
4. 成功時: installPlugin(parsed) を呼び出す
   a. ParsedPlugin から StoredPlugin を生成（enabled: true, installedAt: 現在時刻）
   b. savePluginToStorage() で IndexedDB に保存
   c. loadPlugins() で状態を再読み込み
5. 失敗時: エラーメッセージをステータス表示
```

### 有効化トグル時

```
1. ユーザーがトグルスイッチをクリック
2. togglePlugin(id) を呼び出す
3. 現在の有効化状態を反転
4. updatePluginEnabledInStorage(id, newEnabled) で IndexedDB を更新
5. loadPlugins() で状態を再読み込み（mergedGenres, mergedCommonTags を再計算）
```

### 起動時

```
1. pluginStore が初期化される
2. 自動的に loadPlugins() が実行される
3. IndexedDB から全プラグインを読み込む
4. 有効プラグインの mergedGenres, mergedCommonTags を計算
5. UI にプラグイン一覧とマージ済みデータが反映される
```

---

## マージロジック

### 基本原則

- **enabled フィルタ**: 有効化されたプラグインのみがマージ対象
- **後勝ち**: 同じジャンルID・カテゴリが複数プラグインにある場合、配列の後ろ（後から読み込まれたプラグイン）で上書き
- **完全上書き**: ジャンル単位・カテゴリ単位での完全上書き。タグの個別マージは行わない

### ジャンルマージ

```typescript
function computeMergedGenres(plugins: StoredPlugin[]): GenreData[] {
  const allGenres: Record<string, GenreData> = {};
  for (const plugin of plugins) {
    if (!plugin.enabled) continue;
    for (const [id, genre] of Object.entries(plugin.genres)) {
      allGenres[id] = genre;  // 後勝ち
    }
  }
  return Object.values(allGenres);
}
```

### コモンタグマージ

```typescript
function computeMergedCommonTags(plugins: StoredPlugin[]): Record<string, TagItem[]> {
  const allTags: Record<string, TagItem[]> = {};
  for (const plugin of plugins) {
    if (!plugin.enabled) continue;
    for (const [category, tags] of Object.entries(plugin.commonTags)) {
      allTags[category] = tags;  // 後勝ち
    }
  }
  return allTags;
}
```

---

## 型定義

### `PluginManifest`

プラグインのメタデータ。

```typescript
interface PluginManifest {
  name: string;           // プラグイン名
  version: string;        // バージョン
  author: string;         // 作者名
  description: string;    // 説明
  license?: string;       // ライセンス（任意）
  genres?: string[];      // 対応ジャンルID（任意）
  common?: string[];      // 対応コモンタグカテゴリ（任意）
  presets?: boolean;      // プリセットを含むか（任意）
}
```

### `ParsedPlugin`

ZIP 解析後の一時的なデータ構造。

```typescript
interface ParsedPlugin {
  id: string;                           // プラグインID（sanitize(name@version)）
  manifest: PluginManifest;             // マニフェスト
  genres: Record<string, GenreData>;    // ジャンルデータ
  commonTags: Record<string, TagItem[]>; // コモンタグ
  presets?: PresetData;                 // プリセット（任意）
}
```

### `StoredPlugin`

IndexedDB に永続化されるデータ構造。

```typescript
interface StoredPlugin {
  id: string;                           // プラグインID
  manifest: PluginManifest;             // マニフェスト
  genres: Record<string, GenreData>;    // ジャンルデータ
  commonTags: Record<string, TagItem[]>; // コモンタグ
  presets?: PresetData;                 // プリセット（任意）
  enabled: boolean;                     // 有効化状態
  installedAt: string;                  // インストール日時（ISO 8601）
}
```

### `ParseResult`

ZIP 解析結果の判別可能な型。

```typescript
type ParseResult =
  | { success: true; plugin: ParsedPlugin }
  | { success: false; errors: string[] };
```

---

## 今後の拡張可能性

### テンプレートシステム

- プロンプトテンプレートをプラグインに同梱
- `templates/` ディレクトリで複数テンプレートを配布
- `PromptTemplate` 型（`id`, `nameJa`, `nameEn`, `prompt`, `negativePrompt`）に対応

### LoRA プリセット

- LoRA の重み・組み合わせをプリセットとして配布
- `lora/` ディレクトリで LoRA 設定ファイルを管理
- モデル名・重み・トリガーワードを定義

### プラグイン依存関係

- プラグイン間の依存関係を `manifest.dependencies` で定義
- 依存プラグインの自動インストールまたは警告表示
- バージョン互換性チェック

### プラグインアップデート

- バージョン比較によるアップデート検知
- 同じ `name` で異なる `version` のプラグインをインストールした場合の処理
- 旧バージョンの自動削除または保持

### カテゴリ拡張

- 衣装カテゴリの追加（`@atelier/data` の `OutfitCategories` 拡張）
- コモンタグカテゴリの動的追加
- プラグイン独自カテゴリのサポート

### 配布チャネル

- プラグインリポジトリからのインストール
- URL 指定によるリモート ZIP の直接インストール
- プラグインマーケットプレイス
