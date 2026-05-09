/**
 * pluginStorage のユニットテスト
 *
 * fake-indexeddb を使用して jsdom 環境で IndexedDB をエミュレートする。
 */

import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import {
  savePlugin,
  loadPlugins,
  deletePlugin,
  updatePluginEnabled,
  clearAllPlugins,
} from "../pluginStorage";
import type { StoredPlugin } from "../../types";

/** テスト用のダミープラグインを生成する */
function createDummyPlugin(id: string): StoredPlugin {
  return {
    id,
    manifest: {
      name: `test-plugin-${id}`,
      version: "1.0.0",
      author: "test-author",
      description: "test description",
    },
    genres: {
      test: {
        id: "test",
        name: "Test",
        nameJa: "テスト",
        accent: "#ff0000",
        tags: {
          tops: [{ t: "tag1" }],
          inners: [],
          outers: [],
          bottoms: [],
          socks: [],
          shoes: [],
          acc: [],
          bra: [],
          pants: [],
        },
      },
    },
    commonTags: {
      common: [{ t: "common-tag" }],
    },
    enabled: true,
    installedAt: new Date().toISOString(),
  };
}

describe("pluginStorage", () => {
  beforeEach(async () => {
    await clearAllPlugins();
  });

  it("プラグインを保存して読み込める", async () => {
    const plugin = createDummyPlugin("plugin-1");
    await savePlugin(plugin);

    const loaded = await loadPlugins();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe("plugin-1");
    expect(loaded[0].manifest.name).toBe("test-plugin-plugin-1");
  });

  it("複数のプラグインを保存・読み込める", async () => {
    const pluginA = createDummyPlugin("plugin-a");
    const pluginB = createDummyPlugin("plugin-b");

    await savePlugin(pluginA);
    await savePlugin(pluginB);

    const loaded = await loadPlugins();
    expect(loaded).toHaveLength(2);

    const ids = loaded.map((p) => p.id).sort();
    expect(ids).toEqual(["plugin-a", "plugin-b"]);
  });

  it("同じIDのプラグインを保存すると上書きされる", async () => {
    const plugin = createDummyPlugin("plugin-1");
    await savePlugin(plugin);

    const overwritten = {
      ...plugin,
      manifest: { ...plugin.manifest, name: "overwritten" },
    };
    await savePlugin(overwritten);

    const loaded = await loadPlugins();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].manifest.name).toBe("overwritten");
  });

  it("プラグインを削除できる", async () => {
    const plugin = createDummyPlugin("plugin-1");
    await savePlugin(plugin);

    await deletePlugin("plugin-1");

    const loaded = await loadPlugins();
    expect(loaded).toHaveLength(0);
  });

  it("有効化状態を更新できる", async () => {
    const plugin = createDummyPlugin("plugin-1");
    await savePlugin(plugin);

    await updatePluginEnabled("plugin-1", false);

    const loaded = await loadPlugins();
    expect(loaded[0].enabled).toBe(false);
  });

  it("存在しないプラグインの有効化状態を更新するとエラー", async () => {
    await expect(updatePluginEnabled("not-found", false)).rejects.toThrow(
      "プラグインが見つかりません: not-found"
    );
  });

  it("全てのプラグインを削除できる", async () => {
    await savePlugin(createDummyPlugin("plugin-1"));
    await savePlugin(createDummyPlugin("plugin-2"));

    await clearAllPlugins();

    const loaded = await loadPlugins();
    expect(loaded).toHaveLength(0);
  });
});
