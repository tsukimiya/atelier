import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { useTranslation } from 'react-i18next'
import { GenreListPanel } from './GenreListPanel'
import { TagEditorPanel } from './TagEditorPanel'
import { CommonTagEditorPanel } from './CommonTagEditorPanel'
import { ImportExportPanel } from './ImportExportPanel'

export function ManagementPage() {
  const selectedGenreId = useGenreManagerStore(s => s.selectedManageGenreId)
  const selectedTab = useGenreManagerStore(s => s.selectedManageTab)
  const { t } = useTranslation()

  return (
    <div className="h-full flex flex-col bg-zinc-950">
      {/* Top bar: Import/Export */}
      <ImportExportPanel />
      
      {/* Main content: two columns */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel: Genre list (320px) */}
        <div className="w-80 shrink-0 border-r border-zinc-800 overflow-hidden">
          <GenreListPanel />
        </div>
        
        {/* Right panel: Content */}
        <div className="flex-1 overflow-hidden">
          {selectedTab === 'genre' && selectedGenreId && (
            <TagEditorPanel genreId={selectedGenreId} />
          )}
          {selectedTab === 'genre' && !selectedGenreId && (
            <div className="h-full flex items-center justify-center">
              <p className="text-sm text-zinc-500">{t('mgmt.selectGenre')}</p>
            </div>
          )}
          {selectedTab === 'common' && (
            <CommonTagEditorPanel />
          )}
        </div>
      </div>
    </div>
  )
}