import { useState, useEffect } from 'react'
import { loadRatingData } from '../api/loadRatingData'
import { TagCategoryPanel } from './TagCategoryPanel'
import type { RatingTagData } from '../model/types'

export function TentaclePanel() {
  const [data, setData] = useState<RatingTagData | null>(null)
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set())

  useEffect(() => {
    loadRatingData('tentacle').then(setData)
  }, [])

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev)
      if (next.has(tagId)) next.delete(tagId)
      else next.add(tagId)
      return next
    })
  }

  if (!data) return <div className="p-4 text-sm text-muted-foreground">Loading...</div>
  if (data.error) return <div className="p-4 text-sm text-destructive">Failed to load tentacle data</div>

  return (
    <div className="rounded-lg border-2 border-teal-400/30 bg-gradient-to-br from-teal-900/10 to-emerald-900/10 p-4">
      <h3 className="mb-3 text-lg font-bold text-teal-300">Tentacle — Creature</h3>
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