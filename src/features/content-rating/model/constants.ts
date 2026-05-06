import type { ContentRatingLevel } from './types'

export const RATING_LEVELS: Array<{
  id: ContentRatingLevel
  labelKey: string
  gradientClasses: string
}> = [
  { id: 'general', labelKey: 'contentRating.general', gradientClasses: 'from-gray-400 to-gray-600' },
  { id: 'r15', labelKey: 'contentRating.r15', gradientClasses: 'from-orange-400 to-red-500' },
  { id: 'r18', labelKey: 'contentRating.r18', gradientClasses: 'from-purple-500 to-red-600' },
  { id: 'tentacle', labelKey: 'contentRating.tentacle', gradientClasses: 'from-teal-400 to-emerald-600' },
]

export const DATA_SOURCE_ENV_KEY = 'VITE_CONTENT_RATING_DATA_SOURCE'
