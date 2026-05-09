import { useCallback } from 'react'
import { useTagStore } from '@/features/tags/store/tagStore'
import { useQualityStore } from '../store/qualityStore'
import { RATING_PROMPT_PREFIXES } from '@/features/content-rating/model/constants'
import {
  weightTag,
  mergePromptText,
} from '../utils/promptUtils'

export interface PromptSections {
  quality: string
  character: string
  outfit: string
  environment: string
  pose: string
  r18: string
}

export function usePromptBuilder() {
  const selectedTags = useTagStore((s) => s.selectedTags)
  const tagWeights = useTagStore((s) => s.tagWeights)
  const selectedGenre = useTagStore((s) => s.selectedGenre)
  const genreWeight = useTagStore((s) => s.genreWeight)
  const contentRating = useTagStore((s) => s.contentRating)
  const ratingTagData = useTagStore((s) => s.ratingTagData)
  const qualityTags = useQualityStore((s) => s.selectedTags)

  const buildAutoPrompt = useCallback((): PromptSections => {
    const sections: PromptSections = {
      quality: qualityTags.join(', '),
      character: '',
      outfit: '',
      environment: '',
      pose: '',
      r18: '',
    }

    const outfitTags: string[] = []
    for (const [category, tags] of Object.entries(selectedTags)) {
      if (
        ['tops', 'inners', 'outers', 'bottoms', 'socks', 'shoes', 'acc'].includes(
          category,
        )
      ) {
        for (const tag of tags) {
          const key = `${category}:${tag}`
          const w = tagWeights[key] ?? 1.0
          outfitTags.push(weightTag(tag, w))
        }
      }
    }
    sections.outfit = outfitTags.join(', ')

    // レーティングジャンル（"rating:" prefix）はプロンプトに含めない
    const isRatingGenre = selectedGenre?.startsWith('rating:')
    if (selectedGenre && !isRatingGenre && genreWeight !== 1.0) {
      sections.outfit = `${weightTag(selectedGenre, genreWeight)}, ${sections.outfit}`.trim()
    } else if (selectedGenre && !isRatingGenre) {
      sections.outfit = `${selectedGenre}, ${sections.outfit}`.trim()
    }

    // レーティングカテゴリから選択されたタグを r18 セクションに組み込む
    if (ratingTagData && !ratingTagData.error) {
      const ratingTags: string[] = []
      for (const cat of ratingTagData.categories) {
        const selected = selectedTags[cat.name]
        if (selected) {
          for (const tag of selected) {
            const key = `${cat.name}:${tag}`
            const w = tagWeights[key] ?? 1.0
            ratingTags.push(weightTag(tag, w))
          }
        }
      }
      sections.r18 = ratingTags.join(', ')
    }

    return sections
  }, [selectedTags, tagWeights, selectedGenre, genreWeight, qualityTags, ratingTagData])

  const buildFullPrompt = useCallback((
    manual: PromptSections,
    auto: PromptSections,
  ): string => {
    const ratingPrefix = RATING_PROMPT_PREFIXES[contentRating] ?? ''

    const parts: string[] = []
    for (const key of ['quality', 'character', 'outfit', 'environment', 'pose'] as const) {
      const combined = mergePromptText(auto[key], manual[key])
      if (combined) parts.push(combined)
    }
    // r18 セクションも auto/manual をマージ
    const combinedR18 = mergePromptText(auto.r18, manual.r18)
    if (combinedR18) parts.push(combinedR18)
    return ratingPrefix + parts.join(',\n\n')
  }, [contentRating])

  return { buildAutoPrompt, buildFullPrompt }
}
