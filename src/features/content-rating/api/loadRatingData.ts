import type { ContentRatingLevel, RatingTagData } from '../model/types'
import { DATA_SOURCE_ENV_KEY } from '../model/constants'

const cache = new Map<ContentRatingLevel, RatingTagData>()

/**
 * 指定されたコンテンツレーティングレベルのタグデータを非同期で読み込む。
 * 結果はメモリキャッシュされ、同一レベルの2回目以降の呼び出しはキャッシュを返す。
 *
 * @param rating 読み込むレーティングレベル
 * @returns 読み込んだ RatingTagData（エラー時は categories: [], error: true）
 */
export async function loadRatingData(
  rating: ContentRatingLevel,
): Promise<RatingTagData> {
  // キャッシュがあれば即座に返す
  if (cache.has(rating)) {
    return cache.get(rating)!
  }

  const baseUrl =
    import.meta.env[DATA_SOURCE_ENV_KEY] ?? `${import.meta.env.BASE_URL}data/content-rating`

  try {
    const response = await fetch(`${baseUrl}/${rating}.json`)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const data: RatingTagData = await response.json()
    // 構造の検証
    if (!data.categories || !Array.isArray(data.categories)) {
      throw new Error('Invalid data structure: missing categories array')
    }
    cache.set(rating, data)
    return data
  } catch (err) {
    console.error(`Failed to load content rating data for ${rating}:`, err)
    return { categories: [], error: true }
  }
}

/**
 * レーティングデータのキャッシュをクリアする。
 * 主にテストのセットアップで使用する。
 */
export function clearRatingCache(): void {
  cache.clear()
}
