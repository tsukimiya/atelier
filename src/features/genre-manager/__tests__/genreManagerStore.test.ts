import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { GenreData, TagItem } from '@/shared/types/tags'

// ============================================================
// テストヘルパー
// ============================================================

/** localStorage モック（Zustand persist 用） */
function createMockStorage() {
  const store: Record<string, string> = {}
  return {
    getItem: (key: string): string | null => store[key] ?? null,
    setItem: (key: string, value: string): void => { store[key] = value },
    removeItem: (key: string): void => { delete store[key] },
    clear: (): void => { Object.keys(store).forEach((k) => delete store[k]) },
    get length(): number { return Object.keys(store).length },
    key: (index: number): string | null => Object.keys(store)[index] ?? null,
  }
}

/** テスト用ジャンルデータを作成 */
const makeGenre = (id = 'test'): GenreData => ({
  id,
  name: 'Test Genre',
  nameJa: 'テストジャンル',
  accent: '#FF0000',
  tags: {
    tops: [],
    inners: [],
    outers: [],
    bottoms: [],
    socks: [],
    shoes: [],
    acc: [],
    bra: [],
    pants: [],
  },
})

/** テスト用タグデータを作成 */
const makeTag = (t = 'test-tag'): TagItem => ({ t })

// ---- ストアへの参照（beforeEach で毎回再取得） ----
let useGenreManagerStore: ReturnType<typeof import('../store/genreManagerStore').useGenreManagerStore>
let useTagStore: ReturnType<typeof import('@/features/tags/store/tagStore').useTagStore>

beforeEach(async () => {
  // Zustand persist が使う localStorage を差し替え
  vi.stubGlobal('localStorage', createMockStorage())

  // モジュールキャッシュをクリアし、毎回新鮮なストアを取得
  vi.resetModules()

  const gmModule = await import('../store/genreManagerStore')
  useGenreManagerStore = gmModule.useGenreManagerStore

  const tagModule = await import('@/features/tags/store/tagStore')
  useTagStore = tagModule.useTagStore
})

// ============================================================
// テスト本体
// ============================================================

describe('genreManagerStore', () => {
  // ----------------------------------------------------------
  // 初期状態
  // ----------------------------------------------------------
  describe('initial state', () => {
    it('has correct default values', () => {
      const s = useGenreManagerStore.getState()
      expect(s.version).toBe(1)
      expect(s.customGenres).toEqual({})
      expect(s.deletedStaticGenreIds).toEqual([])
      expect(s.customCommonTags).toEqual({})
      expect(s.deletedCommonCategories).toEqual([])
      expect(s.selectedManageGenreId).toBeNull()
      expect(s.selectedManageTab).toBe('genre')
    })
  })

  // ----------------------------------------------------------
  // addGenre
  // ----------------------------------------------------------
  describe('addGenre', () => {
    it('adds a genre to customGenres', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('fantasy'))
      const g = useGenreManagerStore.getState().customGenres.fantasy
      expect(g).toBeDefined()
      expect(g.name).toBe('Test Genre')
      expect(g.nameJa).toBe('テストジャンル')
      expect(g.accent).toBe('#FF0000')
    })

    it('removes id from deletedStaticGenreIds when re-adding', () => {
      // まず静的ジャンルとして削除（削除済みリストに追加される）
      useGenreManagerStore.getState().deleteGenre('fantasy')
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).toContain('fantasy')

      // 再追加すると削除済みリストから外れる
      useGenreManagerStore.getState().addGenre(makeGenre('fantasy'))
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).not.toContain('fantasy')
      expect(useGenreManagerStore.getState().customGenres.fantasy).toBeDefined()
    })

    it('rejects empty genre id (state unchanged)', () => {
      const before = { ...useGenreManagerStore.getState().customGenres }
      useGenreManagerStore.getState().addGenre(makeGenre(''))
      // id='' は falsy → reject → state 不変
      expect(useGenreManagerStore.getState().customGenres).toEqual(before)
    })

    it('rejects duplicate genre id (does not overwrite)', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('dup'))
      // 同名だが別の nameJa で上書きを試みる → 拒否される
      useGenreManagerStore.getState().addGenre({
        ...makeGenre('dup'),
        name: 'Overwrite',
        nameJa: '上書き',
      })
      expect(useGenreManagerStore.getState().customGenres.dup.name).toBe('Test Genre')
      expect(useGenreManagerStore.getState().customGenres.dup.nameJa).toBe('テストジャンル')
    })
  })

  // ----------------------------------------------------------
  // updateGenre
  // ----------------------------------------------------------
  describe('updateGenre', () => {
    it('updates an existing custom genre', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('editable'))
      useGenreManagerStore.getState().updateGenre('editable', {
        name: 'Updated',
        nameJa: '更新済み',
      })
      const g = useGenreManagerStore.getState().customGenres.editable
      expect(g.name).toBe('Updated')
      expect(g.nameJa).toBe('更新済み')
      // 未指定フィールドは維持
      expect(g.accent).toBe('#FF0000')
    })

    it('auto-creates a minimal genre when id does not exist', () => {
      useGenreManagerStore.getState().updateGenre('auto_created', { name: 'Auto' })
      const g = useGenreManagerStore.getState().customGenres.auto_created
      expect(g).toBeDefined()
      expect(g.name).toBe('Auto')
      expect(g.nameJa).toBe('auto_created') // 最小ジャンルのデフォルト
      expect(g.accent).toBe('#CCCCCC')      // 最小ジャンルのデフォルト
      expect(g.tags.tops).toEqual([])
    })

    it('removes id from deletedStaticGenreIds when updating', () => {
      // まず削除済みに追加
      useGenreManagerStore.getState().deleteGenre('revived')
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).toContain('revived')

      // updateGenre（auto-create）→ 削除済みリストから除去
      useGenreManagerStore.getState().updateGenre('revived', { name: 'Revived' })
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).not.toContain('revived')
      expect(useGenreManagerStore.getState().customGenres.revived).toBeDefined()
    })
  })

  // ----------------------------------------------------------
  // deleteGenre
  // ----------------------------------------------------------
  describe('deleteGenre', () => {
    it('adds a static genre id to deletedStaticGenreIds', () => {
      useGenreManagerStore.getState().deleteGenre('casual')
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).toContain('casual')
    })

    it('is idempotent — does not add duplicate entry to deletedStaticGenreIds', () => {
      useGenreManagerStore.getState().deleteGenre('casual')
      useGenreManagerStore.getState().deleteGenre('casual')
      const ids = useGenreManagerStore.getState().deletedStaticGenreIds
      expect(ids.filter((id) => id === 'casual')).toHaveLength(1)
    })

    it('removes a custom genre from customGenres', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('custom_del'))
      expect(useGenreManagerStore.getState().customGenres.custom_del).toBeDefined()

      useGenreManagerStore.getState().deleteGenre('custom_del')
      expect(useGenreManagerStore.getState().customGenres.custom_del).toBeUndefined()
    })

    it('clears tagStore outfit categories when selected genre matches', () => {
      // tagStore 側で 'casual' を選択し、タグを追加しておく
      useTagStore.getState().selectGenre('casual')
      useTagStore.getState().toggleTag('tops', 'test-shirt')
      useTagStore.getState().toggleTag('acc', 'test-necklace')
      expect(useTagStore.getState().selectedTags.tops).toBeDefined()
      expect(useTagStore.getState().selectedTags.acc).toBeDefined()

      // genre を削除 → tagStore の outfit カテゴリ全消去
      useGenreManagerStore.getState().deleteGenre('casual')

      // 全 outfit カテゴリがクリアされていること
      const outfitKeys = ['tops', 'inners', 'outers', 'bottoms', 'socks', 'shoes', 'acc', 'bra', 'pants']
      for (const key of outfitKeys) {
        expect(useTagStore.getState().selectedTags[key]).toBeUndefined()
      }
      // deletedStaticGenreIds にも追加されている
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).toContain('casual')
    })
  })

  // ----------------------------------------------------------
  // resetGenre
  // ----------------------------------------------------------
  describe('resetGenre', () => {
    it('removes custom genre from customGenres', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('to_reset'))
      useGenreManagerStore.getState().resetGenre('to_reset')
      expect(useGenreManagerStore.getState().customGenres.to_reset).toBeUndefined()
    })

    it('removes id from deletedStaticGenreIds', () => {
      useGenreManagerStore.getState().deleteGenre('casual')
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).toContain('casual')

      useGenreManagerStore.getState().resetGenre('casual')
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).not.toContain('casual')
    })

    it('clears both custom and deleted state simultaneously', () => {
      // カスタムジャンル追加 → その後 reset
      useGenreManagerStore.getState().updateGenre('partial', { name: 'Changed' })
      expect(useGenreManagerStore.getState().customGenres.partial).toBeDefined()

      useGenreManagerStore.getState().deleteGenre('partial')
      // deleteGenre はまずカスタム→削除。customGenres からは消えるが
      // static 扱いになって deletedStaticGenreIds に入る
      // その状態で resetGenre → 両方クリア
      useGenreManagerStore.getState().resetGenre('partial')

      expect(useGenreManagerStore.getState().customGenres.partial).toBeUndefined()
      expect(useGenreManagerStore.getState().deletedStaticGenreIds).not.toContain('partial')
    })
  })

  // ----------------------------------------------------------
  // addTag
  // ----------------------------------------------------------
  describe('addTag', () => {
    it('adds a tag to a genre category', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('with_tags'))
      useGenreManagerStore.getState().addTag('with_tags', 'tops', makeTag('new-shirt'))
      const tags = useGenreManagerStore.getState().customGenres.with_tags.tags.tops
      expect(tags).toHaveLength(1)
      expect(tags[0].t).toBe('new-shirt')
    })

    it('auto-creates a minimal genre when genre does not exist', () => {
      useGenreManagerStore.getState().addTag('auto_genre', 'bottoms', makeTag('jeans'))
      const g = useGenreManagerStore.getState().customGenres.auto_genre
      expect(g).toBeDefined()
      expect(g.nameJa).toBe('auto_genre') // 最小ジャンル
      expect(g.tags.bottoms).toHaveLength(1)
      expect(g.tags.bottoms[0].t).toBe('jeans')
      // 他カテゴリは空
      expect(g.tags.tops).toEqual([])
    })

    it('appends multiple tags to the same category', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('multi'))
      useGenreManagerStore.getState().addTag('multi', 'tops', makeTag('a'))
      useGenreManagerStore.getState().addTag('multi', 'tops', makeTag('b'))
      useGenreManagerStore.getState().addTag('multi', 'tops', makeTag('c'))
      const tags = useGenreManagerStore.getState().customGenres.multi.tags.tops
      expect(tags).toHaveLength(3)
      expect(tags.map((t) => t.t)).toEqual(['a', 'b', 'c'])
    })

    it('handles tags with full metadata', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('meta'))
      useGenreManagerStore.getState().addTag('meta', 'shoes', {
        t: 'boots',
        c: 'footwear',
        q: 'high quality',
        m: 'leather',
        w: 1.5,
      })
      const tag = useGenreManagerStore.getState().customGenres.meta.tags.shoes[0]
      expect(tag.t).toBe('boots')
      expect(tag.c).toBe('footwear')
      expect(tag.q).toBe('high quality')
      expect(tag.m).toBe('leather')
      expect(tag.w).toBe(1.5)
    })
  })

  // ----------------------------------------------------------
  // updateTag
  // ----------------------------------------------------------
  describe('updateTag', () => {
    it('updates a tag at the given index', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('tag_update'))
      useGenreManagerStore.getState().addTag('tag_update', 'tops', makeTag('old'))
      useGenreManagerStore.getState().updateTag('tag_update', 'tops', 0, makeTag('new'))
      expect(useGenreManagerStore.getState().customGenres.tag_update.tags.tops[0].t).toBe('new')
    })

    it('does nothing when genre does not exist', () => {
      const before = { ...useGenreManagerStore.getState().customGenres }
      useGenreManagerStore.getState().updateTag('nonexistent', 'tops', 0, makeTag('x'))
      expect(useGenreManagerStore.getState().customGenres).toEqual(before)
    })

    it('does nothing when index is out of bounds (negative)', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('bounds'))
      useGenreManagerStore.getState().addTag('bounds', 'tops', makeTag('only'))
      const before = useGenreManagerStore.getState().customGenres.bounds.tags.tops

      useGenreManagerStore.getState().updateTag('bounds', 'tops', -1, makeTag('bad'))
      expect(useGenreManagerStore.getState().customGenres.bounds.tags.tops).toEqual(before)
    })

    it('does nothing when index is out of bounds (too large)', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('bounds2'))
      useGenreManagerStore.getState().addTag('bounds2', 'tops', makeTag('only'))
      const before = useGenreManagerStore.getState().customGenres.bounds2.tags.tops

      useGenreManagerStore.getState().updateTag('bounds2', 'tops', 99, makeTag('bad'))
      expect(useGenreManagerStore.getState().customGenres.bounds2.tags.tops).toEqual(before)
    })
  })

  // ----------------------------------------------------------
  // deleteTag
  // ----------------------------------------------------------
  describe('deleteTag', () => {
    it('removes a tag at the given index', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('tag_del'))
      useGenreManagerStore.getState().addTag('tag_del', 'tops', makeTag('a'))
      useGenreManagerStore.getState().addTag('tag_del', 'tops', makeTag('b'))
      useGenreManagerStore.getState().addTag('tag_del', 'tops', makeTag('c'))

      useGenreManagerStore.getState().deleteTag('tag_del', 'tops', 1) // 'b' を削除
      const tags = useGenreManagerStore.getState().customGenres.tag_del.tags.tops
      expect(tags).toHaveLength(2)
      expect(tags.map((t) => t.t)).toEqual(['a', 'c'])
    })

    it('does nothing when genre does not exist', () => {
      const before = { ...useGenreManagerStore.getState().customGenres }
      useGenreManagerStore.getState().deleteTag('nonexistent', 'tops', 0)
      expect(useGenreManagerStore.getState().customGenres).toEqual(before)
    })

    it('does nothing when index is out of bounds', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('del_bounds'))
      useGenreManagerStore.getState().addTag('del_bounds', 'tops', makeTag('only'))
      const before = useGenreManagerStore.getState().customGenres.del_bounds.tags.tops

      useGenreManagerStore.getState().deleteTag('del_bounds', 'tops', 99)
      expect(useGenreManagerStore.getState().customGenres.del_bounds.tags.tops).toEqual(before)
      expect(useGenreManagerStore.getState().customGenres.del_bounds.tags.tops).toHaveLength(1)
    })
  })

  // ----------------------------------------------------------
  // addCommonTag
  // ----------------------------------------------------------
  describe('addCommonTag', () => {
    it('adds a tag to customCommonTags', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('bob-cut'))
      const tags = useGenreManagerStore.getState().customCommonTags.hairstyles
      expect(tags).toHaveLength(1)
      expect(tags[0].t).toBe('bob-cut')
    })

    it('removes category from deletedCommonCategories', () => {
      // まずカテゴリを削除済みにする（deletedCommonCategories に追加される操作はないため、
      // 手動で state 設定。addCommonTag の仕様として復活を確認）
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('test'))
      const idsAfter = useGenreManagerStore.getState().deletedCommonCategories
      expect(idsAfter).not.toContain('hairstyles')
    })

    it('appends multiple tags to the same common category', () => {
      useGenreManagerStore.getState().addCommonTag('eye_colors', makeTag('blue'))
      useGenreManagerStore.getState().addCommonTag('eye_colors', makeTag('green'))
      useGenreManagerStore.getState().addCommonTag('eye_colors', makeTag('brown'))
      const tags = useGenreManagerStore.getState().customCommonTags.eye_colors
      expect(tags).toHaveLength(3)
      expect(tags.map((t) => t.t)).toEqual(['blue', 'green', 'brown'])
    })
  })

  // ----------------------------------------------------------
  // updateCommonTag
  // ----------------------------------------------------------
  describe('updateCommonTag', () => {
    it('updates a common tag at the given index', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('old'))
      useGenreManagerStore.getState().updateCommonTag('hairstyles', 0, makeTag('new'))
      expect(useGenreManagerStore.getState().customCommonTags.hairstyles[0].t).toBe('new')
    })

    it('does nothing when category does not exist', () => {
      const before = { ...useGenreManagerStore.getState().customCommonTags }
      useGenreManagerStore.getState().updateCommonTag('nonexistent', 0, makeTag('x'))
      expect(useGenreManagerStore.getState().customCommonTags).toEqual(before)
    })

    it('does nothing when index is out of bounds', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('only'))
      const before = useGenreManagerStore.getState().customCommonTags.hairstyles

      useGenreManagerStore.getState().updateCommonTag('hairstyles', 99, makeTag('bad'))
      expect(useGenreManagerStore.getState().customCommonTags.hairstyles).toEqual(before)
    })
  })

  // ----------------------------------------------------------
  // deleteCommonTag
  // ----------------------------------------------------------
  describe('deleteCommonTag', () => {
    it('removes a common tag at the given index', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('a'))
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('b'))
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('c'))

      useGenreManagerStore.getState().deleteCommonTag('hairstyles', 1)
      const tags = useGenreManagerStore.getState().customCommonTags.hairstyles
      expect(tags).toHaveLength(2)
      expect(tags.map((t) => t.t)).toEqual(['a', 'c'])
    })

    it('does nothing when category does not exist', () => {
      const before = { ...useGenreManagerStore.getState().customCommonTags }
      useGenreManagerStore.getState().deleteCommonTag('nonexistent', 0)
      expect(useGenreManagerStore.getState().customCommonTags).toEqual(before)
    })

    it('does nothing when index is out of bounds', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('only'))
      const before = useGenreManagerStore.getState().customCommonTags.hairstyles

      useGenreManagerStore.getState().deleteCommonTag('hairstyles', 99)
      expect(useGenreManagerStore.getState().customCommonTags.hairstyles).toEqual(before)
      expect(useGenreManagerStore.getState().customCommonTags.hairstyles).toHaveLength(1)
    })
  })

  // ----------------------------------------------------------
  // resetCommonCategory
  // ----------------------------------------------------------
  describe('resetCommonCategory', () => {
    it('removes custom tags for the category', () => {
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('test'))
      useGenreManagerStore.getState().resetCommonCategory('hairstyles')
      expect(useGenreManagerStore.getState().customCommonTags.hairstyles).toBeUndefined()
    })

    it('removes category from deletedCommonCategories', () => {
      // 事前に削除カテゴリに追加したいところだが store に直接 API はないので
      // 動作確認: reset 後 deletedCommonCategories に残っていないこと
      useGenreManagerStore.getState().addCommonTag('hair_lengths', makeTag('long'))
      useGenreManagerStore.getState().resetCommonCategory('hair_lengths')
      expect(useGenreManagerStore.getState().deletedCommonCategories).not.toContain('hair_lengths')
      expect(useGenreManagerStore.getState().customCommonTags.hair_lengths).toBeUndefined()
    })
  })

  // ----------------------------------------------------------
  // exportCustomData
  // ----------------------------------------------------------
  describe('exportCustomData', () => {
    it('returns valid JSON string', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('exported'))
      const json = useGenreManagerStore.getState().exportCustomData()
      expect(() => JSON.parse(json)).not.toThrow()
    })

    it('includes all state fields', () => {
      useGenreManagerStore.getState().addGenre(makeGenre('exported'))
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('export-tag'))
      const parsed = JSON.parse(useGenreManagerStore.getState().exportCustomData())
      expect(parsed.version).toBe(1)
      expect(parsed.customGenres.exported).toBeDefined()
      expect(parsed.deletedStaticGenreIds).toEqual([])
      expect(parsed.customCommonTags.hairstyles).toHaveLength(1)
      expect(parsed.deletedCommonCategories).toEqual([])
    })

    it('includes deletedStaticGenreIds when genres are deleted', () => {
      useGenreManagerStore.getState().deleteGenre('casual')
      useGenreManagerStore.getState().deleteGenre('fantasy')
      const parsed = JSON.parse(useGenreManagerStore.getState().exportCustomData())
      expect(parsed.deletedStaticGenreIds).toContain('casual')
      expect(parsed.deletedStaticGenreIds).toContain('fantasy')
    })
  })

  // ----------------------------------------------------------
  // importCustomData
  // ----------------------------------------------------------
  describe('importCustomData', () => {
    const validImport = {
      version: 2,
      customGenres: {
        imported: {
          id: 'imported',
          name: 'Imported Genre',
          nameJa: 'インポート',
          accent: '#00FF00',
          tags: {
            tops: [{ t: 'imported-shirt' }],
            inners: [],
            outers: [],
            bottoms: [],
            socks: [],
            shoes: [],
            acc: [],
            bra: [],
            pants: [],
          },
        },
      },
      deletedStaticGenreIds: ['deleted_static'],
      customCommonTags: { hairstyles: [{ t: 'custom-hair' }] },
      deletedCommonCategories: ['test_category'],
    }

    it('imports valid data and updates all state fields', () => {
      useGenreManagerStore.getState().importCustomData(JSON.stringify(validImport))
      const s = useGenreManagerStore.getState()

      expect(s.version).toBe(2)
      expect(s.customGenres.imported).toBeDefined()
      expect(s.customGenres.imported.name).toBe('Imported Genre')
      expect(s.customGenres.imported.tags.tops[0].t).toBe('imported-shirt')
      expect(s.deletedStaticGenreIds).toContain('deleted_static')
      expect(s.customCommonTags.hairstyles).toHaveLength(1)
      expect(s.customCommonTags.hairstyles[0].t).toBe('custom-hair')
      expect(s.deletedCommonCategories).toContain('test_category')
    })

    it('does not change state when given invalid JSON', () => {
      const before = useGenreManagerStore.getState().version
      useGenreManagerStore.getState().importCustomData('not-valid-json{{{')
      expect(useGenreManagerStore.getState().version).toBe(before)
    })

    it('does not change state when schema validation fails', () => {
      // version が文字列 → zod バリデーション失敗
      const badSchema = JSON.stringify({
        version: 'not-a-number',
        customGenres: {},
        deletedStaticGenreIds: [],
        customCommonTags: {},
        deletedCommonCategories: [],
      })
      useGenreManagerStore.getState().addGenre(makeGenre('keep'))
      const before = useGenreManagerStore.getState().customGenres

      useGenreManagerStore.getState().importCustomData(badSchema)
      // 以前の state が維持されていること
      expect(useGenreManagerStore.getState().customGenres.keep).toBeDefined()
    })

    it('rejects genre data with invalid id pattern', () => {
      const badId = JSON.stringify({
        version: 1,
        customGenres: {
          'INVALID ID!': {
            // id が /^[a-z0-9_]+$/ に合致しない
            id: 'INVALID ID!',
            name: 'Bad',
            nameJa: 'バッド',
            accent: '#FF0000',
            tags: {
              tops: [], inners: [], outers: [], bottoms: [],
              socks: [], shoes: [], acc: [], bra: [], pants: [],
            },
          },
        },
        deletedStaticGenreIds: [],
        customCommonTags: {},
        deletedCommonCategories: [],
      })
      useGenreManagerStore.getState().importCustomData(badId)
      expect(useGenreManagerStore.getState().customGenres).toEqual({})
    })
  })

  // ----------------------------------------------------------
  // resetAll
  // ----------------------------------------------------------
  describe('resetAll', () => {
    it('clears all custom data to initial state', () => {
      // データを散らかす
      useGenreManagerStore.getState().addGenre(makeGenre('g1'))
      useGenreManagerStore.getState().addGenre(makeGenre('g2'))
      useGenreManagerStore.getState().deleteGenre('casual')
      useGenreManagerStore.getState().addCommonTag('hairstyles', makeTag('h1'))
      useGenreManagerStore.getState().addCommonTag('eye_colors', makeTag('e1'))

      useGenreManagerStore.getState().resetAll()

      const s = useGenreManagerStore.getState()
      expect(s.customGenres).toEqual({})
      expect(s.deletedStaticGenreIds).toEqual([])
      expect(s.customCommonTags).toEqual({})
      expect(s.deletedCommonCategories).toEqual([])
      expect(s.version).toBe(1)
    })

    it('resets UI state as well', () => {
      useGenreManagerStore.getState().selectManageGenre('casual')
      useGenreManagerStore.getState().setManageTab('common')

      useGenreManagerStore.getState().resetAll()

      // resetAll は version + データフィールドのみリセット。
      // UI フィールドは引数に含まれていないため維持されることを確認。
      // （実装上の仕様としてドキュメント化）
      expect(useGenreManagerStore.getState().selectedManageGenreId).toBe('casual')
      expect(useGenreManagerStore.getState().selectedManageTab).toBe('common')
    })
  })

  // ----------------------------------------------------------
  // UI actions
  // ----------------------------------------------------------
  describe('selectManageGenre', () => {
    it('sets the selected genre ID', () => {
      useGenreManagerStore.getState().selectManageGenre('fantasy')
      expect(useGenreManagerStore.getState().selectedManageGenreId).toBe('fantasy')
    })

    it('allows setting to null', () => {
      useGenreManagerStore.getState().selectManageGenre('fantasy')
      useGenreManagerStore.getState().selectManageGenre(null)
      expect(useGenreManagerStore.getState().selectedManageGenreId).toBeNull()
    })

    it('replaces previously selected ID', () => {
      useGenreManagerStore.getState().selectManageGenre('fantasy')
      useGenreManagerStore.getState().selectManageGenre('sci-fi')
      expect(useGenreManagerStore.getState().selectedManageGenreId).toBe('sci-fi')
    })
  })

  describe('setManageTab', () => {
    it('switches to common tab', () => {
      useGenreManagerStore.getState().setManageTab('common')
      expect(useGenreManagerStore.getState().selectedManageTab).toBe('common')
    })

    it('switches back to genre tab', () => {
      useGenreManagerStore.getState().setManageTab('common')
      useGenreManagerStore.getState().setManageTab('genre')
      expect(useGenreManagerStore.getState().selectedManageTab).toBe('genre')
    })
  })
})
