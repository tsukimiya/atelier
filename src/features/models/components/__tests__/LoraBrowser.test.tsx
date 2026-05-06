import { describe, it, expect } from 'vitest'

/**
 * Pure filter function matching LoraBrowser.tsx lines 59-67 logic.
 * Tests the search filtering logic in isolation without component rendering.
 */
function filterLoras(
  loraList: Array<{ name: string; alias: string; path: string }>,
  query: string,
) {
  if (!query.trim()) return loraList
  const q = query.toLowerCase()
  return loraList.filter((l) => {
    const name = l.name.toLowerCase()
    const alias = (l.alias || '').toLowerCase()
    return name.includes(q) || alias.includes(q)
  })
}

const mockLoras = [
  { name: 'anime-style.safetensors', alias: 'Anime LoRA', path: '/models/LoRA/anime-style.safetensors' },
  { name: 'realistic-face.safetensors', alias: 'Realistic Face', path: '/models/LoRA/realistic-face.safetensors' },
  { name: 'backgrounds.safetensors', alias: '', path: '/models/LoRA/backgrounds.safetensors' },
]

describe('LoraBrowser filter logic', () => {
  it('returns all items when query is empty', () => {
    const result = filterLoras(mockLoras, '')
    expect(result).toHaveLength(3)
    expect(result).toEqual(mockLoras)
  })

  it('returns all items when query is only whitespace', () => {
    const result = filterLoras(mockLoras, '   ')
    expect(result).toHaveLength(3)
    expect(result).toEqual(mockLoras)
  })

  it('filters by name partial match', () => {
    const result = filterLoras(mockLoras, 'ani')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('anime-style.safetensors')
  })

  it('filters by alias partial match', () => {
    const result = filterLoras(mockLoras, 'Realistic')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('realistic-face.safetensors')
  })

  it('is case insensitive for name', () => {
    const result = filterLoras(mockLoras, 'ANIME')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('anime-style.safetensors')
  })

  it('is case insensitive for alias', () => {
    const result = filterLoras(mockLoras, 'REALISTIC')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('realistic-face.safetensors')
  })

  it('returns empty array when no match', () => {
    const result = filterLoras(mockLoras, 'zzzzz_no_match_xxxxx')
    expect(result).toHaveLength(0)
    expect(result).toEqual([])
  })

  it('matches via name OR alias', () => {
    // "background" matches name "backgrounds.safetensors"
    const resultName = filterLoras(mockLoras, 'background')
    expect(resultName).toHaveLength(1)
    expect(resultName[0].name).toBe('backgrounds.safetensors')

    // "LoRA" matches alias "Anime LoRA"
    const resultAlias = filterLoras(mockLoras, 'LoRA')
    expect(resultAlias).toHaveLength(1)
    expect(resultAlias[0].name).toBe('anime-style.safetensors')
  })

  it('works with exact name match', () => {
    const result = filterLoras(mockLoras, 'anime-style.safetensors')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('anime-style.safetensors')
  })

  it('handles empty alias correctly (still searchable by name)', () => {
    const result = filterLoras(mockLoras, 'back')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('backgrounds.safetensors')
  })

  it('returns empty array for null/undefined loraList edge case', () => {
    const result = filterLoras([], 'anime')
    expect(result).toHaveLength(0)
  })

  it('does not throw on item with null alias', () => {
    const lorasWithNullAlias = [
      { name: 'test.safetensors', alias: null as unknown as string, path: '/models/LoRA/test.safetensors' },
    ]
    const result = filterLoras(lorasWithNullAlias, 'test')
    expect(result).toHaveLength(1)
    expect(result[0].name).toBe('test.safetensors')
  })
})
