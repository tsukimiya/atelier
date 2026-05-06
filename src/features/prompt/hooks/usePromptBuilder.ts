import { useTagStore } from '@/features/tags/store/tagStore'
import { useQualityStore } from '../store/qualityStore'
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
  const store = useTagStore()
  const qualityStore = useQualityStore()

  const buildAutoPrompt = (): PromptSections => {
    const { selectedTags, tagWeights, selectedGenre, genreWeight } = store
    const { selectedTags: qualityTags } = qualityStore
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
  }

  const buildFullPrompt = (
    manual: PromptSections,
    auto: PromptSections,
  ): string => {
    const contentRating = useTagStore.getState().contentRating
    const ratingPrefixes: Record<string, string> = {
      r15: 'best quality, soft lighting, gravure style, ',
      r18: 'nsfw, explicit, ',
      tentacle: 'tentacles, dark atmosphere, creature, ',
    }
    const ratingPrefix = ratingPrefixes[contentRating] ?? ''

    const parts: string[] = []
    for (const key of ['quality', 'character', 'outfit', 'environment', 'pose'] as const) {
      const combined = mergePromptText(auto[key], manual[key])
      if (combined) parts.push(combined)
    }
    if (manual.r18) parts.push(manual.r18)
    return ratingPrefix + parts.join(',\n\n')
  }

  return { buildAutoPrompt, buildFullPrompt }
}
