import { describe, it, expect } from 'vitest'
import { getMergedGenres, getMergedCommonTags, isGenreCustom } from '../lib/mergeGenreData'
import type { GenreData, TagItem } from '@/shared/types/tags'

// --- ヘルパー ---

const makeGenre = (id: string, name = 'Test'): GenreData => ({
  id, name, nameJa: 'テスト', accent: '#FF0000',
  tags: { tops: [], inners: [], outers: [], bottoms: [], socks: [], shoes: [], acc: [], bra: [], pants: [] }
})

const STATIC: GenreData[] = [makeGenre('casual'), makeGenre('school'), makeGenre('maid')]

// ============================================================================
// getMergedGenres
// ============================================================================

describe('getMergedGenres', () => {
  it('カスタムデータがなければ静的ジャンルをそのまま返す', () => {
    const result = getMergedGenres(STATIC, {}, [])
    expect(result).toHaveLength(3)
    expect(result[0].id).toBe('casual')
    expect(result[1].id).toBe('school')
    expect(result[2].id).toBe('maid')
  })

  it('静的リストに存在しないカスタムジャンルを末尾に追加する', () => {
    const custom = { custom1: makeGenre('custom1', 'Custom') }
    const result = getMergedGenres(STATIC, custom, [])
    expect(result).toHaveLength(4)
    expect(result[3].id).toBe('custom1')
    expect(result[3].name).toBe('Custom')
  })

  it('静的ジャンルと同名のカスタムジャンルで上書きされる', () => {
    const custom = { casual: makeGenre('casual', 'Overridden') }
    const result = getMergedGenres(STATIC, custom, [])
    expect(result).toHaveLength(3)
    expect(result[0].id).toBe('casual')
    expect(result[0].name).toBe('Overridden')
  })

  it('deletedIds に含まれる静的ジャンルは除外される', () => {
    const result = getMergedGenres(STATIC, {}, ['casual', 'school'])
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('maid')
  })

  it('削除された静的ジャンルでもカスタム上書きがあればカスタムが優先される（Step 2 で再追加）', () => {
    const custom = { casual: makeGenre('casual', 'Custom') }
    const result = getMergedGenres(STATIC, custom, ['casual'])
    // Step 1: casual は deletedIds でスキップ → Step 2: addedCustomIds にないため追加
    expect(result).toHaveLength(3)
    const found = result.find(g => g.id === 'casual')
    expect(found).toBeDefined()
    expect(found!.name).toBe('Custom')
  })

  it('すべての静的ジャンルを削除し、カスタムジャンルのみ残す', () => {
    const custom = { new1: makeGenre('new1', 'New1'), new2: makeGenre('new2', 'New2') }
    const result = getMergedGenres(STATIC, custom, ['casual', 'school', 'maid'])
    expect(result).toHaveLength(2)
    expect(result[0].id).toBe('new1')
    expect(result[1].id).toBe('new2')
  })
})

// ============================================================================
// getMergedCommonTags
// ============================================================================

describe('getMergedCommonTags', () => {
  const STATIC_COMMON: Record<string, TagItem[]> = {
    hairstyles: [{ t: 'long hair' }],
    hair_colors: [{ t: 'black hair' }],
  }

  it('カスタムがなければ静的共通タグをそのまま返す', () => {
    const result = getMergedCommonTags(STATIC_COMMON, {}, [])
    expect(result.hairstyles).toHaveLength(1)
    expect(result.hairstyles[0].t).toBe('long hair')
    expect(result.hair_colors).toHaveLength(1)
  })

  it('カスタムが静的カテゴリを上書きする', () => {
    const custom = { hairstyles: [{ t: 'custom hair' }] }
    const result = getMergedCommonTags(STATIC_COMMON, custom, [])
    expect(result.hairstyles).toHaveLength(1)
    expect(result.hairstyles[0].t).toBe('custom hair')
    // hair_colors は静的のまま
    expect(result.hair_colors[0].t).toBe('black hair')
  })

  it('deletedCategories 指定で該当カテゴリを除外する', () => {
    const result = getMergedCommonTags(STATIC_COMMON, {}, ['hair_colors'])
    expect(result.hairstyles).toBeDefined()
    expect(result.hairstyles).toHaveLength(1)
    expect(result.hair_colors).toBeUndefined()
  })

  it('deletedCategories かつカスタムありの場合、削除が勝つ', () => {
    const custom = { hair_colors: [{ t: 'custom black' }] }
    const result = getMergedCommonTags(STATIC_COMMON, custom, ['hair_colors'])
    // deletedCategories に含まれるため、カスタムがあっても除外される
    expect(result.hairstyles).toBeDefined()
    expect(result.hair_colors).toBeUndefined()
  })

  it('新しいカスタムカテゴリを追加する', () => {
    const custom = { new_cat: [{ t: 'new tag' }] }
    const result = getMergedCommonTags(STATIC_COMMON, custom, [])
    expect(result.hairstyles).toBeDefined()
    expect(result.hair_colors).toBeDefined()
    expect(result.new_cat).toHaveLength(1)
    expect(result.new_cat[0].t).toBe('new tag')
  })
})

// ============================================================================
// isGenreCustom
// ============================================================================

describe('isGenreCustom', () => {
  it('ID が customGenres に存在すれば true を返す', () => {
    expect(isGenreCustom('test', { test: makeGenre('test') })).toBe(true)
  })

  it('ID が customGenres に存在しなければ false を返す', () => {
    expect(isGenreCustom('missing', {})).toBe(false)
  })
})
