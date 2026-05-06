import { useState, useEffect } from 'react'
import { loadRatingData } from '../api/loadRatingData'
import { TagCategoryPanel } from './TagCategoryPanel'
import type { RatingTagData, ContentRatingLevel } from '../model/types'

const PANEL_CONFIG: Record<Exclude<ContentRatingLevel, 'general'>, {
  label: string
  borderClass: string
  bgClass: string
  headingClass: string
  headingText: string
  errorMessage: string
}> = {
  r15: {
    label: 'r15',
    borderClass: 'border-orange-400/30',
    bgClass: 'from-orange-900/10 to-red-900/10',
    headingClass: 'text-orange-300',
    headingText: 'R15 — Gravure',
    errorMessage: 'Failed to load R15 data',
  },
  r18: {
    label: 'r18',
    borderClass: 'border-purple-400/30',
    bgClass: 'from-purple-900/10 to-red-900/10',
    headingClass: 'text-purple-300',
    headingText: 'R18 — Adult',
    errorMessage: 'Failed to load R18 data',
  },
  tentacle: {
    label: 'tentacle',
    borderClass: 'border-teal-400/30',
    bgClass: 'from-teal-900/10 to-emerald-900/10',
    headingClass: 'text-teal-300',
    headingText: 'Tentacle — Creature',
    errorMessage: 'Failed to load tentacle data',
  },
}

interface RatingPanelProps {
  rating: Exclude<ContentRatingLevel, 'general'>
}

export function RatingPanel({ rating }: RatingPanelProps) {
  const [data, setData] = useState<RatingTagData | null>(null)
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set())
  const config = PANEL_CONFIG[rating]

  useEffect(() => {
    loadRatingData(rating).then(setData)
  }, [rating])

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev)
      if (next.has(tagId)) next.delete(tagId)
      else next.add(tagId)
      return next
    })
  }

  if (!data) return <div className="p-4 text-sm text-muted-foreground">Loading...</div>
  if (data.error) return <div className="p-4 text-sm text-destructive">{config.errorMessage}</div>

  return (
    <div className={`rounded-lg border-2 ${config.borderClass} bg-gradient-to-br ${config.bgClass} p-4`}>
      <h3 className={`mb-3 text-lg font-bold ${config.headingClass}`}>{config.headingText}</h3>
      {data.categories.map((cat) => (
        <TagCategoryPanel
          key={cat.name}
          category={cat}
          selectedTags={selectedTags}
          onTagToggle={toggleTag}
        />
      ))}
    </div>
  )
}
