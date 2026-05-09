export type ContentRatingLevel = 'general' | 'r15' | 'r18' | 'r18plus'

export interface RatingTag {
  id: string
  /** Stable Diffusion 用の英語タグ（プロンプトにそのまま使用） */
  tag: string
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
