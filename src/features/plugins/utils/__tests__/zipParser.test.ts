/**
 * zipParser のユニットテスト
 *
 * JSZip を使ってプログラムで ZIP を組み立て、parsePluginZip の動作を検証する。
 */

import { describe, it, expect } from "vitest";
import JSZip from "jszip";
import { readFileSync } from "fs";
import { parsePluginZip } from "../zipParser";
import type { ParseResult } from "../../types";

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

/**
 * オブジェクトから ZIP File を生成する
 */
async function createZipFile(
  entries: Record<string, unknown>,
  fileName = "test.zip"
): Promise<File> {
  const zip = new JSZip();
  for (const [path, content] of Object.entries(entries)) {
    if (typeof content === "string") {
      zip.file(path, content);
    } else {
      zip.file(path, JSON.stringify(content));
    }
  }
  const blob = await zip.generateAsync({ type: "blob" });
  // jsdom 環境では File がグローバルに存在する
  return new File([blob], fileName, { type: "application/zip" });
}

/**
 * ParseResult のエラーメッセージを平坦化して返す
 */
function getErrors(result: ParseResult): string[] {
  return result.success ? [] : result.errors;
}

// ---------------------------------------------------------------------------
// 正常系
// ---------------------------------------------------------------------------

describe("正常系", () => {
  it("manifest + genres + common + presets の完全な ZIP をパースできる", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Test Plugin",
        version: "1.0.0",
        author: "tester",
        description: "A test plugin",
        license: "MIT",
        genres: ["maid"],
        common: ["quality"],
        presets: true,
      },
      "genres/maid.json": {
        id: "maid",
        name: "Maid",
        nameJa: "メイド",
        accent: "#FF0000",
        tags: {
          tops: [{ t: "maid apron" }],
          inners: [],
          outers: [],
          bottoms: [{ t: "maid skirt" }],
          socks: [],
          shoes: [],
          acc: [],
          bra: [],
          pants: [],
        },
      },
      "common/quality.json": [
        { t: "masterpiece", w: 1.2 },
        { t: "best quality" },
      ],
      "presets.json": {
        sampler: "DPM++ 2M Karras",
        steps: 28,
        cfg_scale: 7,
        seed: -1,
        batch_size: 1,
        width: 512,
        height: 512,
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.plugin.id).toBe("test-plugin@1.0.0");
    expect(result.plugin.manifest.name).toBe("Test Plugin");
    expect(Object.keys(result.plugin.genres)).toContain("maid");
    expect(Object.keys(result.plugin.commonTags)).toContain("quality");
    expect(result.plugin.commonTags["quality"]).toHaveLength(2);
    expect(result.plugin.presets).toBeDefined();
    expect(result.plugin.presets!.sampler).toBe("DPM++ 2M Karras");
    expect(result.plugin.presets!.steps).toBe(28);
  });

  it("manifest のみの ZIP をパースできる", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Minimal",
        version: "0.0.1",
        author: "anon",
        description: "minimal plugin",
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.plugin.genres).toEqual({});
    expect(result.plugin.commonTags).toEqual({});
    expect(result.plugin.presets).toBeUndefined();
  });

  it("presets.json が簡易形式の場合も正しくパースできる", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Simple Preset",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "presets.json": {
        sampler: "DPM++ 2M Karras",
        steps: 28,
        cfg_scale: 7,
        seed: -1,
        batch_size: 1,
        width: 512,
        height: 512,
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.plugin.presets).toBeDefined();
    expect(result.plugin.presets!.sampler).toBe("DPM++ 2M Karras");
    expect(result.plugin.presets!.steps).toBe(28);
    expect(result.plugin.presets!.cfg_scale).toBe(7);
    expect(result.plugin.presets!.seed).toBe(-1);
    expect(result.plugin.presets!.batch_size).toBe(1);
    expect(result.plugin.presets!.width).toBe(512);
    expect(result.plugin.presets!.height).toBe(512);
  });

  it("公式 ZIP をパースできる", async () => {
    const buffer = readFileSync(
      "node_modules/@atelier/data/atelier-official-data.zip"
    );
    const file = new File([buffer], "atelier-official-data.zip", {
      type: "application/zip",
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(result.plugin.manifest.name).toBeDefined();
    expect(Object.keys(result.plugin.genres).length).toBeGreaterThan(0);
    expect(Object.keys(result.plugin.commonTags).length).toBeGreaterThan(0);
    expect(result.plugin.presets).toBeDefined();
    expect(result.plugin.presets!.sampler).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// 異常系
// ---------------------------------------------------------------------------

describe("異常系", () => {
  it("manifest.json がない場合はエラー", async () => {
    const file = await createZipFile({
      "genres/maid.json": { id: "maid", name: "Maid", nameJa: "メイド", accent: "#FF0000", tags: {} },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    expect(getErrors(result)).toContain("manifest.json が見つかりません");
  });

  it("manifest.json が不正な JSON の場合はエラー", async () => {
    const zip = new JSZip();
    zip.file("manifest.json", "{ invalid json");
    const blob = await zip.generateAsync({ type: "blob" });
    const file = new File([blob], "bad.zip", { type: "application/zip" });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    expect(getErrors(result)).toContain("manifest.json の JSON パースに失敗しました");
  });

  it("manifest の必須フィールドが欠落している場合はエラー", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Bad Plugin",
        // version, author, description 欠落
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    const errs = getErrors(result);
    expect(errs).toContain("manifest.json: version: Invalid input: expected string, received undefined");
    expect(errs).toContain("manifest.json: author: Invalid input: expected string, received undefined");
    expect(errs).toContain("manifest.json: description: Invalid input: expected string, received undefined");
  });

  it("genres/ 内の JSON がスキーマ違反の場合はエラーを収集する", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Genre Error",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "genres/bad.json": {
        id: "bad-id!", // 不正な id（英数字とアンダースコア以外）
        name: "Bad",
        nameJa: "バッド",
        accent: "#GGGGGG", // 不正な hex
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
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    const errs = getErrors(result);
    expect(errs.some((e) => e.includes("genres/bad.json"))).toBe(true);
    expect(errs.some((e) => e.includes("id"))).toBe(true);
    expect(errs.some((e) => e.includes("accent"))).toBe(true);
  });

  it("common/ 内の JSON が配列でない場合はエラー", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Common Error",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "common/not-array.json": 123,
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    expect(getErrors(result)).toContain(
      "common/not-array.json: 不正な形式です"
    );
  });

  it("common/ 内の JSON がオブジェクト形式の場合も正しくパースできる", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Common Object",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "common/character.json": {
        hairstyles: [{ t: "short hair" }, { t: "long hair", w: 1.1 }],
        hair_colors: [{ t: "blonde" }, { t: "black hair" }],
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(true);
    if (!result.success) return;

    expect(Object.keys(result.plugin.commonTags)).toContain("hairstyles");
    expect(Object.keys(result.plugin.commonTags)).toContain("hair_colors");
    expect(result.plugin.commonTags["hairstyles"]).toHaveLength(2);
    expect(result.plugin.commonTags["hairstyles"][0].t).toBe("short hair");
    expect(result.plugin.commonTags["hairstyles"][1].w).toBe(1.1);
    expect(result.plugin.commonTags["hair_colors"]).toHaveLength(2);
  });

  it("common/ 内の JSON がオブジェクト形式で値が配列でない場合はエラー", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Common Object Error",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "common/bad-object.json": {
        good: [{ t: "ok" }],
        bad: "not array",
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    const errs = getErrors(result);
    expect(errs.some((e) => e.includes("common/bad-object.json.bad: 配列ではありません"))).toBe(true);
  });

  it("common/ 内のタグがスキーマ違反の場合はエラー", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Tag Error",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "common/bad-tags.json": [
        { t: "valid tag" },
        { w: "not a number" }, // t 欠落、w の型不正
      ],
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    const errs = getErrors(result);
    expect(errs.some((e) => e.includes("common/bad-tags.json"))).toBe(true);
    expect(errs.some((e) => e.includes("Invalid input: expected string, received undefined"))).toBe(true);
  });

  it("presets.json がスキーマ違反の場合はエラー", async () => {
    const file = await createZipFile({
      "manifest.json": {
        name: "Preset Error",
        version: "1.0.0",
        author: "tester",
        description: "test",
      },
      "presets.json": {
        // name, timestamp, settings 欠落
        version: 1,
      },
    });

    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    const errs = getErrors(result);
    expect(errs.some((e) => e.includes("presets.json"))).toBe(true);
  });

  it("ZIP でないファイルの場合はエラー", async () => {
    const file = new File(["not a zip"], "test.txt", { type: "text/plain" });
    const result = await parsePluginZip(file);
    expect(result.success).toBe(false);
    expect(getErrors(result)).toContain("ZIP ファイルの読み込みに失敗しました");
  });
});
