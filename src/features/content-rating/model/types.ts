export type ContentRatingLevel = 'general' | 'r15' | 'r18' | 'r18plus'

export interface RatingTag {
  id: string
  label: string
  weight: number
}

export interface RatingCategory {
  name: string
  tags: RatingTag[]
}

export interface RatingTagData {
  categories: RatingCategory[]
  error?: boolean
}
