import { z } from "zod";

export const OUTFIT_CATEGORIES = [
  { key: "tops", labelJa: "トップス", labelEn: "Tops" },
  { key: "inners", labelJa: "インナー", labelEn: "Inners" },
  { key: "outers", labelJa: "アウター", labelEn: "Outers" },
  { key: "bottoms", labelJa: "ボトムス", labelEn: "Bottoms" },
  { key: "socks", labelJa: "靴下", labelEn: "Socks" },
  { key: "shoes", labelJa: "靴", labelEn: "Shoes" },
  { key: "acc", labelJa: "アクセサリー", labelEn: "Accessories" },
  { key: "bra", labelJa: "ブラ・下着", labelEn: "Bra / Lingerie" },
  { key: "pants", labelJa: "パンツ・下着", labelEn: "Pants / Underwear" },
] as const;

export const COMMON_CATEGORIES = [
  { key: "hairstyles", labelJa: "髪型", labelEn: "Hairstyles" },
  { key: "hair_lengths", labelJa: "髪の長さ", labelEn: "Hair Lengths" },
  { key: "hair_colors", labelJa: "髪の色", labelEn: "Hair Colors" },
  { key: "eye_colors", labelJa: "目の色", labelEn: "Eye Colors" },
  { key: "eye_shapes", labelJa: "目の形", labelEn: "Eye Shapes" },
  { key: "skin_tones", labelJa: "肌の色", labelEn: "Skin Tones" },
  { key: "expressions", labelJa: "表情", labelEn: "Expressions" },
  { key: "eye_gazes", labelJa: "視線", labelEn: "Eye Gazes" },
  { key: "character_count", labelJa: "人数", labelEn: "Character Count" },
  { key: "contact", labelJa: "接触ポーズ", labelEn: "Contact Poses" },
  { key: "mood", labelJa: "雰囲気ポーズ", labelEn: "Mood Poses" },
  { key: "angles", labelJa: "アングル", labelEn: "Angles" },
  { key: "compositions", labelJa: "構図", labelEn: "Compositions" },
  { key: "shots", labelJa: "ショット", labelEn: "Shots" },
  { key: "natural", labelJa: "自然光", labelEn: "Natural Lighting" },
  { key: "studio", labelJa: "スタジオ照明", labelEn: "Studio Lighting" },
  { key: "effect", labelJa: "演出光", labelEn: "Effect Lighting" },
  { key: "color", labelJa: "色光", labelEn: "Color Lighting" },
  { key: "fantasy", labelJa: "幻想照明", labelEn: "Fantasy Lighting" },
  { key: "shadow", labelJa: "影・コントラスト", labelEn: "Shadows" },
  { key: "simple", labelJa: "シンプル背景", labelEn: "Simple Background" },
  { key: "cute", labelJa: "かわいい背景", labelEn: "Cute Background" },
  { key: "school", labelJa: "学校背景", labelEn: "School Background" },
  { key: "city", labelJa: "街背景", labelEn: "City Background" },
  { key: "indoor", labelJa: "屋内背景", labelEn: "Indoor Background" },
  { key: "nature", labelJa: "自然背景", labelEn: "Nature Background" },
  { key: "stage", labelJa: "ステージ背景", labelEn: "Stage Background" },
  { key: "fantasy_bg", labelJa: "ファンタジー背景", labelEn: "Fantasy Background" },
] as const;

export const tagItemSchema = z.object({
  t: z.string().min(1),
  c: z.string().optional(),
  q: z.string().optional(),
  m: z.string().optional(),
  w: z.number().optional(),
});

export const genreDataSchema = z.object({
  id: z.string().min(1).regex(/^[a-z0-9_]+$/),
  name: z.string().min(1),
  nameJa: z.string().min(1),
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  tags: z.object({
    tops: z.array(tagItemSchema),
    inners: z.array(tagItemSchema),
    outers: z.array(tagItemSchema),
    bottoms: z.array(tagItemSchema),
    socks: z.array(tagItemSchema),
    shoes: z.array(tagItemSchema),
    acc: z.array(tagItemSchema),
    bra: z.array(tagItemSchema),
    pants: z.array(tagItemSchema),
  }),
});

export const importDataSchema = z.object({
  version: z.number(),
  customGenres: z.record(z.string(), genreDataSchema),
  deletedStaticGenreIds: z.array(z.string()),
  customCommonTags: z.record(z.string(), z.array(tagItemSchema)),
  deletedCommonCategories: z.array(z.string()),
});
