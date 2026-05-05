import type { GenreData, TagItem } from '@/shared/types/tags'

export function getMergedGenres(
  staticGenres: GenreData[],
  customGenres: Record<string, GenreData>,
  deletedIds: string[]
): GenreData[] {
  const result: GenreData[] = []
  const addedCustomIds = new Set<string>()

  // 1. Process static genres
  for (const genre of staticGenres) {
    if (deletedIds.includes(genre.id)) continue  // skipped (deleted)
    if (customGenres[genre.id]) {
      result.push(customGenres[genre.id])  // custom override
      addedCustomIds.add(genre.id)
    } else {
      result.push(genre)  // static as-is
    }
  }

  // 2. Append new custom genres (not in static list)
  for (const [id, genre] of Object.entries(customGenres)) {
    if (!addedCustomIds.has(id)) {
      result.push(genre)
    }
  }

  return result
}

export function getMergedCommonTags(
  staticCommon: Record<string, TagItem[]>,
  customCommon: Record<string, TagItem[]>,
  deletedCategories: string[]
): Record<string, TagItem[]> {
  const result: Record<string, TagItem[]> = {}

  // Process static categories
  for (const [key, tags] of Object.entries(staticCommon)) {
    if (!deletedCategories.includes(key)) {
      result[key] = customCommon[key] ?? tags
    }
  }

  // Append new custom categories
  for (const [key, tags] of Object.entries(customCommon)) {
    if (!(key in result) && !deletedCategories.includes(key)) {
      result[key] = tags
    }
  }

  return result
}

export function isGenreCustom(
  id: string,
  customGenres: Record<string, GenreData>
): boolean {
  return id in customGenres
}
