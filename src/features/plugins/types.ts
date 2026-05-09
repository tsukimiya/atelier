/**
 * プラグイン関連の型定義
 *
 * IndexedDB で永続化するプラグインデータの型を定義する。
 */

import { z } from "zod";
import type { GenreData, TagItem, PresetData } from "@atelier/data";

/**
 * プラグインマニフェストスキーマ
 */
export const pluginManifestSchema = z.object({
  name: z.string().min(1),
  version: z.string().min(1),
  author: z.string().min(1),
  description: z.string().min(1),
  license: z.string().optional(),
  genres: z.array(z.string()).optional(),
  common: z.array(z.string()).optional(),
  presets: z.boolean().optional(),
});

/**
 * プラグインマニフェスト
 *
 * プラグインのメタデータを表す。
 */
export type PluginManifest = z.infer<typeof pluginManifestSchema>;

/**
 * ZIP 解析後のプラグインデータ
 *
 * パース成功時に返される一時的なプラグイン構造。
 */
export interface ParsedPlugin {
  /** プラグインID（sanitize(manifest.name + '@' + manifest.version)） */
  id: string;
  /** マニフェスト */
  manifest: PluginManifest;
  /** ジャンルデータ（ジャンルID -> GenreData） */
  genres: Record<string, GenreData>;
  /** コモンタグデータ（カテゴリ名 -> TagItem[]） */
  commonTags: Record<string, TagItem[]>;
  /** プリセットデータ（省略可能） */
  presets?: PresetData;
}

/**
 * ZIP 解析結果
 *
 * 成功時は plugin を、失敗時はエラーメッセージ配列を返す判別可能な型。
 */
export type ParseResult =
  | { success: true; plugin: ParsedPlugin }
  | { success: false; errors: string[] };

/**
 * 永続化されるプラグインデータ
 *
 * IndexedDB に保存される1件のプラグインデータ。
 */
export interface StoredPlugin {
  /** プラグインID（manifest.name + '@' + manifest.version のハッシュまたはサニタイズ済み文字列） */
  id: string;
  /** マニフェスト */
  manifest: PluginManifest;
  /** ジャンルデータ（ジャンルID -> GenreData） */
  genres: Record<string, GenreData>;
  /** コモンタグデータ（カテゴリ名 -> TagItem[]） */
  commonTags: Record<string, TagItem[]>;
  /** プリセットデータ（省略可能） */
  presets?: PresetData;
  /** 有効化状態 */
  enabled: boolean;
  /** インストール日時（ISO 8601形式） */
  installedAt: string;
}
