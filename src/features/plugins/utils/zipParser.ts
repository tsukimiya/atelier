/**
 * ZIP ファイル解凍・バリデーション
 *
 * ユーザーがアップロードしたプラグイン ZIP を解析し、
 * @atelier/data の Zod スキーマで検証する。
 */

import JSZip from "jszip";
import {
  genreDataSchema,
  tagItemSchema,
  presetDataSchema,
} from "@atelier/data";
import type { GenreData, TagItem, PresetData } from "@atelier/data";
import {
  pluginManifestSchema,
  type PluginManifest,
  type ParsedPlugin,
  type ParseResult,
} from "../types";

/**
 * プラグインIDを生成する
 *
 * name@version を小文字化し、英数字・@._- 以外を - に置換する。
 */
function generatePluginId(manifest: PluginManifest): string {
  const base = `${manifest.name}@${manifest.version}`;
  return base.toLowerCase().replace(/[^a-z0-9@._-]/g, "-");
}

/**
 * ZIP 内の JSON ファイルをテキストとして読み出す
 */
async function readZipText(
  zip: JSZip,
  path: string
): Promise<string | undefined> {
  const file = zip.file(path);
  if (!file) return undefined;
  return await file.async("text");
}

/**
 * ZIP 内の指定ディレクトリ直下にある .json ファイルを列挙する
 */
function listJsonFiles(zip: JSZip, dir: string): JSZip.JSZipObject[] {
  const normalized = dir.endsWith("/") ? dir : `${dir}/`;
  return zip.filter((relativePath, file) => {
    if (file.dir) return false;
    if (!relativePath.endsWith(".json")) return false;
    const parts = relativePath.split("/");
    // 直下のファイルのみ（サブディレクトリは無視）
    return parts.length === 2 && parts[0] + "/" === normalized;
  });
}

/**
 * ZIP ファイルを解析してプラグインデータを検証する
 *
 * @param file ユーザーが選択した ZIP ファイル
 * @returns 成功時は ParsedPlugin、失敗時はエラーメッセージ配列
 */
export async function parsePluginZip(file: File): Promise<ParseResult> {
  const MAX_ZIP_SIZE = 10 * 1024 * 1024; // 10MB
  if (file.size > MAX_ZIP_SIZE) {
    return { success: false, errors: ["ファイルサイズが大きすぎます（最大10MB）"] };
  }

  const errors: string[] = [];

  let zip: JSZip;
  try {
    const arrayBuffer = await file.arrayBuffer();
    zip = await JSZip.loadAsync(arrayBuffer);
  } catch (e) {
    return { success: false, errors: ["ZIP ファイルの読み込みに失敗しました"] };
  }

  // ---------------------------------------------------------------------------
  // manifest.json（必須）
  // ---------------------------------------------------------------------------
  const manifestText = await readZipText(zip, "manifest.json");
  if (!manifestText) {
    return { success: false, errors: ["manifest.json が見つかりません"] };
  }

  let manifestRaw: unknown;
  try {
    manifestRaw = JSON.parse(manifestText);
  } catch {
    return { success: false, errors: ["manifest.json の JSON パースに失敗しました"] };
  }

  const manifestResult = pluginManifestSchema.safeParse(manifestRaw);
  if (!manifestResult.success) {
    return {
      success: false,
      errors: manifestResult.error.issues.map(
        (i) => `manifest.json: ${i.path.join(".")}: ${i.message}`
      ),
    };
  }
  const manifest = manifestResult.data;

  // ---------------------------------------------------------------------------
  // genres/（オプション）
  // ---------------------------------------------------------------------------
  const genres: Record<string, GenreData> = {};
  const genreFiles = listJsonFiles(zip, "genres");
  for (const genreFile of genreFiles) {
    const fileName = genreFile.name; // e.g. "genres/maid.json"
    const text = await genreFile.async("text");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      errors.push(`${fileName}: JSON パースに失敗しました`);
      continue;
    }

    const parseResult = genreDataSchema.safeParse(json);
    if (!parseResult.success) {
      const msgs = parseResult.error.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      errors.push(`${fileName}: ${msgs.join(", ")}`);
      continue;
    }

    const genre = parseResult.data;
    genres[genre.id] = genre;
  }

  // ---------------------------------------------------------------------------
  // common/（オプション）
  // ---------------------------------------------------------------------------
  const commonTags: Record<string, TagItem[]> = {};
  const commonFiles = listJsonFiles(zip, "common");
  for (const commonFile of commonFiles) {
    const fileName = commonFile.name; // e.g. "common/quality.json"
    const categoryName = fileName.split("/").pop()?.replace(".json", "") ?? "";
    const text = await commonFile.async("text");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      errors.push(`${fileName}: JSON パースに失敗しました`);
      continue;
    }

    if (Array.isArray(json)) {
      // 既存の配列形式対応
      const tagErrors: string[] = [];
      const validatedTags: TagItem[] = [];
      for (let i = 0; i < json.length; i++) {
        const tagResult = tagItemSchema.safeParse(json[i]);
        if (!tagResult.success) {
          // 公式データに含まれる空文字タグはスキップ
          if (isEmptyTag(json[i])) {
            continue;
          }
          const msgs = tagResult.error.issues.map(
            (e) => `${e.path.join(".")}: ${e.message}`
          );
          tagErrors.push(`[${i}]: ${msgs.join(", ")}`);
        } else {
          validatedTags.push(tagResult.data);
        }
      }

      if (tagErrors.length > 0) {
        errors.push(`${fileName}: ${tagErrors.join("; ")}`);
        continue;
      }

      commonTags[categoryName] = validatedTags;
    } else if (typeof json === "object" && json !== null) {
      // オブジェクト形式対応: { "hairstyles": [...], "hair_colors": [...] }
      for (const [catName, tagArray] of Object.entries(json)) {
        if (Array.isArray(tagArray)) {
          const tagErrors: string[] = [];
          const validatedTags: TagItem[] = [];
          for (let i = 0; i < tagArray.length; i++) {
            const tagResult = tagItemSchema.safeParse(tagArray[i]);
            if (!tagResult.success) {
              if (isEmptyTag(tagArray[i])) {
                continue;
              }
              const msgs = tagResult.error.issues.map(
                (e) => `${e.path.join(".")}: ${e.message}`
              );
              tagErrors.push(`[${i}]: ${msgs.join(", ")}`);
            } else {
              validatedTags.push(tagResult.data);
            }
          }

          if (tagErrors.length > 0) {
            errors.push(`${fileName}.${catName}: ${tagErrors.join("; ")}`);
            continue;
          }

          commonTags[catName] = validatedTags;
        } else if (typeof tagArray === "object" && tagArray !== null) {
          // 2段階ネスト対応: { "style_groups": { "sub": [...] } }
          for (const [subCatName, subTagArray] of Object.entries(tagArray)) {
            if (!Array.isArray(subTagArray)) {
              errors.push(`${fileName}.${catName}.${subCatName}: 配列ではありません`);
              continue;
            }

            const tagErrors: string[] = [];
            const validatedTags: TagItem[] = [];
            for (let i = 0; i < subTagArray.length; i++) {
              const tagResult = tagItemSchema.safeParse(subTagArray[i]);
              if (!tagResult.success) {
                if (isEmptyTag(subTagArray[i])) {
                  continue;
                }
                const msgs = tagResult.error.issues.map(
                  (e) => `${e.path.join(".")}: ${e.message}`
                );
                tagErrors.push(`[${i}]: ${msgs.join(", ")}`);
              } else {
                validatedTags.push(tagResult.data);
              }
            }

            if (tagErrors.length > 0) {
              errors.push(`${fileName}.${catName}.${subCatName}: ${tagErrors.join("; ")}`);
              continue;
            }

            commonTags[subCatName] = validatedTags;
          }
        } else {
          errors.push(`${fileName}.${catName}: 配列ではありません`);
        }
      }
    } else {
      errors.push(`${fileName}: 不正な形式です`);
    }
  }

  // ---------------------------------------------------------------------------
  // presets.json（オプション）
  // ---------------------------------------------------------------------------
  let presets: PresetData | undefined;
  const presetsText = await readZipText(zip, "presets.json");
  if (presetsText) {
    let json: unknown;
    try {
      json = JSON.parse(presetsText);
    } catch {
      errors.push("presets.json: JSON パースに失敗しました");
    }
    if (json !== undefined) {
      const presetResult = presetDataSchema.safeParse(json);
      if (!presetResult.success) {
        const msgs = presetResult.error.issues.map(
          (e) => `${e.path.join(".")}: ${e.message}`
        );
        errors.push(`presets.json: ${msgs.join(", ")}`);
      } else {
        presets = presetResult.data;
      }
    }
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const plugin: ParsedPlugin = {
    id: generatePluginId(manifest),
    manifest,
    genres,
    commonTags,
    presets,
  };

  return { success: true, plugin };
}

/**
 * タグが空文字（公式データに含まれるプレースホルダー）かどうか判定する
 */
function isEmptyTag(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as Record<string, unknown>).t === ""
  );
}
