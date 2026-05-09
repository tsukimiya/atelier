/**
 * pluginStore のユニットテスト
 *
 * fake-indexeddb を使用して jsdom 環境で IndexedDB をエミュレートする。
 * 各テストでモジュールをリセットし、ストアの初期化をやり直す。
 */

import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { ParsedPlugin } from "../../types";
import { clearAllPlugins } from "../../storage/pluginStorage";

/** テスト用の ParsedPlugin を生成する */
function createParsedPlugin(overrides: Partial<ParsedPlugin> = {}): ParsedPlugin {
  return {
    id: "test-plugin@1.0.0",
    manifest: {
      name: "test-plugin",
      version: "1.0.0",
      author: "test",
      description: "test description",
    },
    genres: {},
    commonTags: {},
    ...overrides,
  };
}

let usePluginStore: typeof import("../pluginStore").usePluginStore;

beforeEach(async () => {
  // モジュールキャッシュをクリアしてストアの初期化をやり直す
  vi.resetModules();
  // IndexedDB をクリーンアップ
  await clearAllPlugins();
  // ストアを再インポート（loadPlugins の自動実行が走る）
  const mod = await import("../pluginStore");
  usePluginStore = mod.usePluginStore;
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("pluginStore", () => {
  it("初期状態は読み込み中でプラグイン0件", () => {
    const state = usePluginStore.getState();
    expect(state.plugins).toEqual([]);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.mergedGenres).toEqual([]);
    expect(state.mergedCommonTags).toEqual({});
  });

  it("loadPlugins で IndexedDB からプラグインを読み込む", async () => {
    const { savePlugin } = await import("../../storage/pluginStorage");
    await savePlugin({
      id: "p1",
      manifest: {
        name: "p1",
        version: "1.0.0",
        author: "a",
        description: "d",
      },
      genres: {
        g1: {
          id: "g1",
          name: "G1",
          nameJa: "G1",
          accent: "#000000",
          tags: {
            tops: [],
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
      commonTags: {},
      enabled: true,
      installedAt: new Date().toISOString(),
    });

    await usePluginStore.getState().loadPlugins();

    const state = usePluginStore.getState();
    expect(state.plugins).toHaveLength(1);
    expect(state.plugins[0].id).toBe("p1");
    expect(state.isLoading).toBe(false);
  });

  it("installPlugin で ParsedPlugin を保存し一覧に反映される", async () => {
    const parsed = createParsedPlugin({
      id: "plugin-a",
      genres: {
        genreA: {
          id: "genreA",
          name: "Genre A",
          nameJa: "ジャンルA",
          accent: "#ff0000",
          tags: {
            tops: [{ t: "tagA" }],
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
        common: [{ t: "commonA" }],
      },
    });

    await usePluginStore.getState().installPlugin(parsed);

    const state = usePluginStore.getState();
    expect(state.plugins).toHaveLength(1);
    expect(state.plugins[0].id).toBe("plugin-a");
    expect(state.plugins[0].enabled).toBe(true);
    expect(state.mergedGenres).toHaveLength(1);
    expect(state.mergedGenres[0].id).toBe("genreA");
    expect(state.mergedCommonTags.common).toHaveLength(1);
    expect(state.mergedCommonTags.common[0].t).toBe("commonA");
  });

  it("togglePlugin で有効/無効を切り替え merged データが変化する", async () => {
    const parsed = createParsedPlugin({
      id: "plugin-b",
      genres: {
        genreB: {
          id: "genreB",
          name: "Genre B",
          nameJa: "ジャンルB",
          accent: "#00ff00",
          tags: {
            tops: [{ t: "tagB" }],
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
        common: [{ t: "commonB" }],
      },
    });

    await usePluginStore.getState().installPlugin(parsed);
    expect(usePluginStore.getState().mergedGenres).toHaveLength(1);

    await usePluginStore.getState().togglePlugin("plugin-b");
    expect(usePluginStore.getState().plugins[0].enabled).toBe(false);
    expect(usePluginStore.getState().mergedGenres).toHaveLength(0);
    expect(usePluginStore.getState().mergedCommonTags).toEqual({});

    await usePluginStore.getState().togglePlugin("plugin-b");
    expect(usePluginStore.getState().plugins[0].enabled).toBe(true);
    expect(usePluginStore.getState().mergedGenres).toHaveLength(1);
  });

  it("uninstallPlugin でプラグインが一覧から消える", async () => {
    const parsed = createParsedPlugin({ id: "plugin-c" });
    await usePluginStore.getState().installPlugin(parsed);

    await usePluginStore.getState().uninstallPlugin("plugin-c");

    expect(usePluginStore.getState().plugins).toHaveLength(0);
  });

  it("複数プラグインのマージで同じ genre ID は後勝ち", async () => {
    const plugin1 = createParsedPlugin({
      id: "plugin-1",
      genres: {
        shared: {
          id: "shared",
          name: "Shared",
          nameJa: "共有",
          accent: "#000000",
          tags: {
            tops: [{ t: "old" }],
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
        cat: [{ t: "old-tag" }],
      },
    });

    const plugin2 = createParsedPlugin({
      id: "plugin-2",
      genres: {
        shared: {
          id: "shared",
          name: "Shared",
          nameJa: "共有",
          accent: "#ffffff",
          tags: {
            tops: [{ t: "new" }],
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
        cat: [{ t: "new-tag" }],
      },
    });

    await usePluginStore.getState().installPlugin(plugin1);
    await usePluginStore.getState().installPlugin(plugin2);

    const state = usePluginStore.getState();
    expect(state.mergedGenres).toHaveLength(1);
    expect(state.mergedGenres[0].tags.tops[0].t).toBe("new");
    expect(state.mergedCommonTags.cat[0].t).toBe("new-tag");
  });
});
