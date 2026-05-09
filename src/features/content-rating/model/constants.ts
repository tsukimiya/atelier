import type { ContentRatingLevel } from './types'

export const RATING_LEVELS: Array<{
  id: ContentRatingLevel
  labelKey: string
  gradientClasses: string
}> = [
  { id: 'general', labelKey: 'contentRating.general', gradientClasses: 'from-gray-400 to-gray-600' },
  { id: 'r15', labelKey: 'contentRating.r15', gradientClasses: 'from-orange-400 to-red-500' },
  { id: 'r18', labelKey: 'contentRating.r18', gradientClasses: 'from-purple-500 to-red-600' },
  { id: 'r18plus', labelKey: 'contentRating.r18plus', gradientClasses: 'from-teal-400 to-emerald-600' },
]

export const RATING_PROMPT_PREFIXES: Record<ContentRatingLevel, string> = {
  general: '',
  r15: 'best quality, soft lighting, gravure style, ',
  r18: 'nsfw, explicit, ',
  r18plus: 'tentacles, dark atmosphere, creature, ',
}

export const DATA_SOURCE_ENV_KEY = 'VITE_CONTENT_RATING_DATA_SOURCE'

/**
 * レーティング別ジャンルのサイドバー背景色・ボーダー色
 */
export const RATING_SIDEBAR_STYLES: Record<Exclude<ContentRatingLevel, 'general'>, {
  bgClass: string
  borderClass: string
  dotClass: string
  textClass: string
}> = {
  r15: {
    bgClass: 'bg-orange-500/10',
    borderClass: 'border-l-orange-400',
    dotClass: 'bg-orange-400',
    textClass: 'text-orange-200',
  },
  r18: {
    bgClass: 'bg-purple-500/10',
    borderClass: 'border-l-purple-400',
    dotClass: 'bg-purple-400',
    textClass: 'text-purple-200',
  },
  r18plus: {
    bgClass: 'bg-teal-500/10',
    borderClass: 'border-l-teal-400',
    dotClass: 'bg-teal-400',
    textClass: 'text-teal-200',
  },
}
