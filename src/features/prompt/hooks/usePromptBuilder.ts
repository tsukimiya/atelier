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

    if (selectedGenre && genreWeight !== 1.0) {
      sections.outfit = `${weightTag(selectedGenre, genreWeight)}, ${sections.outfit}`.trim()
    } else if (selectedGenre) {
      sections.outfit = `${selectedGenre}, ${sections.outfit}`.trim()
    }

    return sections
  }, [selectedTags, tagWeights, selectedGenre, genreWeight, qualityTags])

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
    if (manual.r18) parts.push(manual.r18)
    return ratingPrefix + parts.join(',\n\n')
  }, [contentRating])

  return { buildAutoPrompt, buildFullPrompt }
}
