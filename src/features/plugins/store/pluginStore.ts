/**
 * プラグイン管理用 Zustand ストア
 *
 * IndexedDB（pluginStorage）と連携し、インストール済みプラグインの一覧・
 * 有効化状態・マージ済みデータを管理する。
 *
 * 注意: persist ミドルウェアは使用しない（IndexedDB を直接使用するため）。
 */

import { create } from "zustand";
import type { ParsedPlugin, StoredPlugin } from "../types";
import type { GenreData, TagItem } from "@atelier/data";
import {
  savePlugin as savePluginToStorage,
  loadPlugins as loadPluginsFromStorage,
  deletePlugin as deletePluginFromStorage,
  updatePluginEnabled as updatePluginEnabledInStorage,
} from "../storage/pluginStorage";

/** プラグインストアの状態とアクション */
interface PluginStoreState {
  /** インストール済みプラグイン一覧 */
  plugins: StoredPlugin[];
  /** 読み込み中フラグ */
  isLoading: boolean;
  /** エラーメッセージ */
  error: string | null;
  /** 有効プラグインのジャンルをマージしたデータ */
  mergedGenres: GenreData[];
  /** 有効プラグインのコモンタグをマージしたデータ */
  mergedCommonTags: Record<string, TagItem[]>;
  /** ZIP解析結果を保存してインストールする */
  installPlugin: (parsed: ParsedPlugin) => Promise<void>;
  /** プラグインをアンインストールする */
  uninstallPlugin: (id: string) => Promise<void>;
  /** 有効/無効を切り替える */
  togglePlugin: (id: string) => Promise<void>;
  /** IndexedDB からプラグインを読み込む */
  loadPlugins: () => Promise<void>;
}

/**
 * 有効プラグインのジャンルをマージする
 *
 * 同じ genre ID が複数プラグインにある場合は配列の後ろ（後から読み込まれた）で上書き。
 */
function computeMergedGenres(plugins: StoredPlugin[]): GenreData[] {
  const allGenres: Record<string, GenreData> = {};
  for (const plugin of plugins) {
    if (!plugin.enabled) continue;
    for (const [id, genre] of Object.entries(plugin.genres)) {
      allGenres[id] = genre;
    }
  }
  return Object.values(allGenres);
}

/**
 * 有効プラグインのコモンタグをマージする
 *
 * 同じカテゴリが複数プラグインにある場合は配列の後ろ（後から読み込まれた）で上書き。
 */
function computeMergedCommonTags(
  plugins: StoredPlugin[]
): Record<string, TagItem[]> {
  const allTags: Record<string, TagItem[]> = {};
  for (const plugin of plugins) {
    if (!plugin.enabled) continue;
    for (const [category, tags] of Object.entries(plugin.commonTags)) {
      allTags[category] = tags;
    }
  }
  return allTags;
}

export const usePluginStore = create<PluginStoreState>((set, get) => ({
  plugins: [],
  isLoading: true,
  error: null,
  mergedGenres: [],
  mergedCommonTags: {},

  async installPlugin(parsed: ParsedPlugin) {
    const stored: StoredPlugin = {
      id: parsed.id,
      manifest: parsed.manifest,
      genres: parsed.genres,
      commonTags: parsed.commonTags,
      presets: parsed.presets,
      enabled: true,
      installedAt: new Date().toISOString(),
    };
    await savePluginToStorage(stored);
    await get().loadPlugins();
  },

  async uninstallPlugin(id: string) {
    await deletePluginFromStorage(id);
    await get().loadPlugins();
  },

  async togglePlugin(id: string) {
    const plugin = get().plugins.find((p) => p.id === id);
    if (!plugin) return;
    await updatePluginEnabledInStorage(id, !plugin.enabled);
    await get().loadPlugins();
  },

  async loadPlugins() {
    set({ isLoading: true, error: null });
    try {
      const plugins = await loadPluginsFromStorage();
      set({
        plugins,
        isLoading: false,
        mergedGenres: computeMergedGenres(plugins),
        mergedCommonTags: computeMergedCommonTags(plugins),
      });
    } catch (err) {
      set({
        isLoading: false,
        error:
          err instanceof Error ? err.message : "不明なエラーが発生しました",
      });
    }
  },
}));

// 起動時（ストア初期化時）に自動的に IndexedDB から読み込む
usePluginStore.getState().loadPlugins();
