import { useEffect, useMemo, useState } from 'react'
import tagsData from '../data/danbooru-tags.json'

export type Category = 'all' | 'general' | 'character' | 'copyright' | 'meta' | 'artist'

export interface TagResult {
  tag: string
  category: string
  count: number
  ja: string
}

const tags = tagsData as TagResult[]

export function useAutocomplete() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category>('all')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 150)
    return () => clearTimeout(timer)
  }, [query])

  const results = useMemo(() => {
    if (debouncedQuery.length < 2) return []
    const q = debouncedQuery.toLowerCase()
    let filtered = tags.filter(
      (t) => t.tag.startsWith(q) || t.tag.includes(q),
    )
    if (category !== 'all') {
      filtered = filtered.filter((t) => t.category === category)
    }
    return filtered.slice(0, 18)
  }, [debouncedQuery, category])

  return { query, setQuery, category, setCategory, results }
}
