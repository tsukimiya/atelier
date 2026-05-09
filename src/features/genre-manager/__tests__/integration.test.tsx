import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ManagementPage } from '../components/ManagementPage'
import { GenreListPanel } from '../components/GenreListPanel'

// Mock usePluginStore so tests have default genre data
vi.mock('@/features/plugins/store/pluginStore', () => ({
  usePluginStore: vi.fn((selector: (s: {
    mergedGenres: unknown[]
    mergedCommonTags: Record<string, unknown>
  }) => unknown) => selector({
    mergedGenres: [{
      id: 'casual',
      name: 'Casual',
      nameJa: 'カジュアル',
      accent: '#FF6B6B',
      tags: {
        tops: [], inners: [], outers: [], bottoms: [],
        socks: [], shoes: [], acc: [], bra: [], pants: [],
      },
    }],
    mergedCommonTags: {},
  })),
}))

// NOTE: zustand persist ミドルウェアが使用する localStorage API は、
// vitest 4 + Node.js --localstorage-file フラグの干渉により
// setItem/removeItem が欠落する場合がある。
// ストアのデフォルト状態（customGenres: {}, selectedManageGenreId: null 等）は
// そのままテストに使用できるため、beforeEach での state リセットは行わない。

// ============================================================================
// ManagementPage
// ============================================================================

describe('ManagementPage', () => {
  it('renders without crashing', () => {
    const { container } = render(<ManagementPage />)
    expect(container).toBeTruthy()
  })

  it('shows genre list panel header', () => {
    render(<ManagementPage />)
    // mgmt.genres = "Genre List"
    expect(screen.getByText('Genre List')).toBeInTheDocument()
  })

  it('shows export button from ImportExportPanel', () => {
    render(<ManagementPage />)
    // mgmt.export = "Export"（📤 絵文字付き）
    expect(screen.getByText(/Export/)).toBeInTheDocument()
  })

  it('shows placeholder when no genre selected (default tab is genre)', () => {
    render(<ManagementPage />)
    // mgmt.selectGenre = "Select a genre"
    expect(screen.getByText('Select a genre')).toBeInTheDocument()
  })
})

// ============================================================================
// GenreListPanel
// ============================================================================

describe('GenreListPanel', () => {
  it('shows genre items from static data', () => {
    render(<GenreListPanel />)
    // 静的データの最初のジャンル "casual" の name は "Casual"
    expect(screen.getByText('Casual')).toBeInTheDocument()
  })

  it('shows Add Genre button in footer', () => {
    render(<GenreListPanel />)
    // mgmt.addGenre = "Add Genre"
    expect(screen.getByText('Add Genre')).toBeInTheDocument()
  })

  it('shows Common Tags button in footer', () => {
    render(<GenreListPanel />)
    // mgmt.commonTags = "Common Tags"
    expect(screen.getByText('Common Tags')).toBeInTheDocument()
  })
})
