import { useState, useCallback } from 'react'
import { useTagStore } from '@/features/tags/store/tagStore'
import { useGenreData } from '@/features/tags/hooks/useGenreData'
import { useLockStore } from '../store/lockStore'
import { pickRandomN } from '../utils/gachaUtils'
import type { TagItem } from '@/shared/types/tags'

import characterData from '@/data/common/character.json'
import posesData from '@/data/common/poses.json'
import lightingData from '@/data/common/lighting.json'
import backgroundsData from '@/data/common/backgrounds.json'
import compositionsData from '@/data/common/compositions.json'

export interface GachaChange {
  before: string[]
  after: string[]
}

export interface GachaResult {
  type: 'character' | 'all' | 'force'
  changes: Record<string, GachaChange>
  timestamp: number
}

const OUTFIT_CATEGORIES = ['tops', 'inners', 'outers', 'bottoms', 'socks', 'shoes', 'acc', 'bra', 'pants']

function getCharacterCategories(): Record<string, TagItem[]> {
  return characterData as Record<string, TagItem[]>
}

function getShotCategories(): Record<string, TagItem[]> {
  return { ...posesData, ...compositionsData, ...lightingData, ...backgroundsData } as Record<string, TagItem[]>
}

function snapshotTags(tags: Record<string, string[]>): Record<string, string[]> {
  const result: Record<string, string[]> = {}
  for (const [key, value] of Object.entries(tags)) {
    result[key] = [...value]
  }
  return result
}

function computeChanges(
  before: Record<string, string[]>,
  after: Record<string, string[]>,
): Record<string, GachaChange> {
  const changes: Record<string, GachaChange> = {}
  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)])

  for (const key of allKeys) {
    const b = before[key] ?? []
    const a = after[key] ?? []
    const same = b.length === a.length && b.every((v, i) => v === a[i])
    if (!same) {
      changes[key] = { before: [...b], after: [...a] }
    }
  }

  return changes
}

export function useGacha() {
  const store = useTagStore()
  const { genres } = useGenreData()
  const { lockOutfit, lockAppearance, lockShot } = useLockStore()
  const [lastResult, setLastResult] = useState<GachaResult | null>(null)

  const performCharacterGacha = useCallback(() => {
    const before = snapshotTags(store.selectedTags)
    const characterCategories = getCharacterCategories()

    for (const [cat, items] of Object.entries(characterCategories)) {
      if (items.length === 0) continue
      store.clearCategory(cat)
      const selected = pickRandomN(items, 1)
      selected.forEach((item) => store.toggleTag(cat, item.t))
    }

    const after = snapshotTags(store.selectedTags)
    setLastResult({
      type: 'character',
      changes: computeChanges(before, after),
      timestamp: Date.now(),
    })
  }, [store])

  const performAllShuffle = useCallback(
    (ignoreLocks = false) => {
      const before = snapshotTags(store.selectedTags)
      const genre = genres.find((g) => g.id === store.selectedGenre)

      // Outfit
      if (!lockOutfit || ignoreLocks) {
        if (genre) {
          for (const cat of OUTFIT_CATEGORIES) {
            const items = genre.tags[cat as keyof typeof genre.tags]
            if (!items || items.length === 0) continue
            store.clearCategory(cat)
            const count = Math.floor(Math.random() * 2) + 2 // 2-3
            const selected = pickRandomN(items, count)
            selected.forEach((item) => store.toggleTag(cat, item.t))
          }
        }
      }

      // Appearance
      if (!lockAppearance || ignoreLocks) {
        const characterCategories = getCharacterCategories()
        for (const [cat, items] of Object.entries(characterCategories)) {
          if (items.length === 0) continue
          store.clearCategory(cat)
          const selected = pickRandomN(items, 1)
          selected.forEach((item) => store.toggleTag(cat, item.t))
        }
      }

      // Shot
      if (!lockShot || ignoreLocks) {
        const shotCategories = getShotCategories()
        for (const [cat, items] of Object.entries(shotCategories)) {
          if (items.length === 0) continue
          store.clearCategory(cat)
          const count = Math.floor(Math.random() * 2) + 1 // 1-2
          const selected = pickRandomN(items, count)
          selected.forEach((item) => store.toggleTag(cat, item.t))
        }
      }

      const after = snapshotTags(store.selectedTags)
      setLastResult({
        type: ignoreLocks ? 'force' : 'all',
        changes: computeChanges(before, after),
        timestamp: Date.now(),
      })
    },
    [store, genres, lockOutfit, lockAppearance, lockShot],
  )

  const randomizeCharacter = useCallback(() => {
    performCharacterGacha()
  }, [performCharacterGacha])

  const randomizeAll = useCallback(() => {
    performAllShuffle(false)
  }, [performAllShuffle])

  const randomizeForce = useCallback(() => {
    performAllShuffle(true)
  }, [performAllShuffle])

  return { randomizeCharacter, randomizeAll, randomizeForce, lastResult }
}
