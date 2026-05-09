/**
 * プラグインデータの永続化層
 *
 * IndexedDB（idb-keyval）を使用してプラグインデータを保存・読み込みする。
 * 個別キー方式を採用し、大きな JSON を分割して保存する。
 */

import { get, set, del } from "idb-keyval";
import type { StoredPlugin } from "../types";

/** プラグインデータのキープレフィックス */
const PLUGIN_PREFIX = "atelier:plugin:";

/** プラグインID一覧を管理するキー */
const PLUGIN_IDS_KEY = "atelier:plugin-ids";

/**
 * プラグインデータ用のキーを生成する
 */
function pluginKey(pluginId: string): string {
  return `${PLUGIN_PREFIX}${pluginId}`;
}

/**
 * 保存済みのプラグインID一覧を取得する
 */
async function getPluginIds(): Promise<string[]> {
  const ids = await get<string[]>(PLUGIN_IDS_KEY);
  return ids ?? [];
}

/**
 * プラグインID一覧を保存する
 */
async function setPluginIds(ids: string[]): Promise<void> {
  await set(PLUGIN_IDS_KEY, ids);
}

/**
 * プラグインを保存する
 *
 * 同じIDのプラグインが存在する場合は上書きする。
 */
export async function savePlugin(plugin: StoredPlugin): Promise<void> {
  const id = plugin.id;
  const key = pluginKey(id);

  // ID一覧を取得
  const ids = await getPluginIds();

  if (!ids.includes(id)) {
    // 新規プラグイン: データ保存とID一覧更新を並列実行
    await Promise.all([
      set(key, plugin),
      setPluginIds([...ids, id]),
    ]);
  } else {
    // 上書き: プラグインデータのみ保存
    await set(key, plugin);
  }
}

/**
 * 全てのプラグインを読み込む
 */
export async function loadPlugins(): Promise<StoredPlugin[]> {
  const ids = await getPluginIds();
  if (ids.length === 0) {
    return [];
  }

  const plugins = (await Promise.all(
    ids.map((id) => get<StoredPlugin>(pluginKey(id)))
  )).filter((p): p is StoredPlugin => p !== undefined);

  return plugins;
}

/**
 * プラグインを削除する
 */
export async function deletePlugin(pluginId: string): Promise<void> {
  const key = pluginKey(pluginId);
  await del(key);

  // ID一覧から削除
  const ids = await getPluginIds();
  const filtered = ids.filter((id) => id !== pluginId);
  if (filtered.length !== ids.length) {
    await setPluginIds(filtered);
  }
}

/**
 * プラグインの有効化状態を更新する
 */
export async function updatePluginEnabled(
  pluginId: string,
  enabled: boolean
): Promise<void> {
  const key = pluginKey(pluginId);
  const plugin = await get<StoredPlugin>(key);

  if (!plugin) {
    throw new Error(`プラグインが見つかりません: ${pluginId}`);
  }

  plugin.enabled = enabled;
  await set(key, plugin);
}

/**
 * 全てのプラグインデータを削除する
 */
export async function clearAllPlugins(): Promise<void> {
  const ids = await getPluginIds();

  // 各プラグインデータとID一覧を並列削除
  await Promise.all([
    ...ids.map((id) => del(pluginKey(id))),
    del(PLUGIN_IDS_KEY),
  ]);
}
