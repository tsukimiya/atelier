import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { GenreSidebar } from '@/features/tags/components/GenreSidebar'
import { TagSelector } from '@/features/tags/components/TagSelector'
import { PromptBuilder } from '@/features/prompt/components/PromptBuilder'
import { ManagementPage } from '@/features/genre-manager/components/ManagementPage'
import { PluginPanel } from '@/features/plugins/components/PluginPanel'
import { GachaPanel } from '@/features/gacha/components/GachaPanel'
import { SettingsPanel } from '@/features/generation/components/SettingsPanel'
import { ConnectionSetup } from '@/features/connection/components/ConnectionSetup'
import { ImagePreview } from '@/features/gallery/components/ImagePreview'
import { ImageHistory } from '@/features/gallery/components/ImageHistory'
import type { HistoryEntry } from '@/features/gallery/store/historyStore'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [settingsOpen, setSettingsOpen] = useState(true)
  const [viewMode, setViewMode] = useState<'tags' | 'builder' | 'manage' | 'plugins'>('tags')
  const [showConnection, setShowConnection] = useState(false)
  const [currentImage, setCurrentImage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentSeed, setCurrentSeed] = useState<number | undefined>(undefined)
  const [showPreview, setShowPreview] = useState(false)

  const handleOpenPlugins = () => setViewMode('plugins')

  const handleSelectImage = (entry: HistoryEntry) => {
    setCurrentImage(entry.imageBase64)
    setCurrentSeed(entry.seed)
  }

  const handleDownload = () => {
    if (currentImage) {
      const link = document.createElement('a')
      link.href = `data:image/png;base64,${currentImage}`
      link.download = `atelier-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleGenerationStart = () => {
    setIsGenerating(true)
  }

  const handleGenerationEnd = () => {
    setIsGenerating(false)
  }

  const handleImageGenerated = (imageBase64: string, seed: number) => {
    setCurrentImage(imageBase64)
    setCurrentSeed(seed)
    setShowPreview(true)
  }

  return (
    <div className="h-screen w-screen flex bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Genre Sidebar - left, 240px, collapsible */}
      <aside className={cn(sidebarOpen ? 'w-60' : 'w-0', 'shrink-0 border-r border-zinc-800 transition-all duration-200 overflow-hidden')}>
        <GenreSidebar onOpenPlugins={handleOpenPlugins} />
      </aside>
      
      {/* Builder Center - fills remaining space */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-12 shrink-0 border-b border-zinc-800 flex items-center px-4 gap-2">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-zinc-400 hover:text-zinc-200">☰</button>
          <h1 className="text-sm font-medium">Atelier</h1>
          <div className="flex-1" />
          <button
            onClick={() => setShowConnection(!showConnection)}
            className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded border border-zinc-700"
          >
            🔌
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'tags' ? 'builder' : 'tags')}
            className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded border border-zinc-700"
          >
            {viewMode === 'builder' ? 'Tags' : 'Builder'}
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'manage' ? 'tags' : 'manage')}
            className={cn(
              'text-xs px-2 py-1 rounded border',
              viewMode === 'manage' 
                ? 'text-zinc-200 border-zinc-400 bg-zinc-800' 
                : 'text-zinc-400 hover:text-zinc-200 border-zinc-700'
            )}
          >
            🛠 Manage
          </button>
          <button
            onClick={() => setViewMode(viewMode === 'plugins' ? 'tags' : 'plugins')}
            className={cn(
              'text-xs px-2 py-1 rounded border',
              viewMode === 'plugins'
                ? 'text-zinc-200 border-zinc-400 bg-zinc-800'
                : 'text-zinc-400 hover:text-zinc-200 border-zinc-700'
            )}
          >
            📦 Plugins
          </button>
          <button onClick={() => setSettingsOpen(!settingsOpen)} className="text-zinc-400 hover:text-zinc-200">⚙</button>
        </header>
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="shrink-0 border-b border-zinc-800 overflow-y-auto">
            <GachaPanel />
          </div>
          {showConnection && (
            <div className="shrink-0 border-b border-zinc-800 p-3">
              <ConnectionSetup />
            </div>
          )}
          <div className="flex-1 overflow-hidden">
            {viewMode === 'manage' ? <ManagementPage /> : viewMode === 'plugins' ? <PluginPanel /> : viewMode === 'builder' ? <PromptBuilder /> : <TagSelector onOpenPlugins={handleOpenPlugins} />}
          </div>
          {/* Image Preview — collapsible */}
          <div className="shrink-0 border-t border-zinc-800">
            <div className="flex items-center justify-between px-4 py-2">
              <span className="text-xs text-zinc-400">
                {currentImage ? 'Preview' : ''}
              </span>
              {currentImage && (
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-xs text-zinc-400 hover:text-zinc-200"
                >
                  {showPreview ? '✕ Close' : 'Show'}
                </button>
              )}
            </div>
            {showPreview && (
              <div className="p-4 pt-0">
                <ImagePreview
                  imageBase64={currentImage}
                  onDownload={handleDownload}
                  isGenerating={isGenerating}
                  seed={currentSeed}
                />
              </div>
            )}
            {!showPreview && isGenerating && (
              <div className="p-4 pt-0">
                <div className="flex items-center gap-3 border border-zinc-700 rounded-lg bg-zinc-900 p-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-zinc-100"></div>
                  <p className="text-sm text-zinc-400">Generating...</p>
                </div>
              </div>
            )}
            {!showPreview && !isGenerating && !currentImage && (
              <div className="p-4 pt-0">
                <ImagePreview imageBase64={null} onDownload={handleDownload} isGenerating={false} />
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* Settings Panel - right, 420px, collapsible */}
      <aside className={cn(settingsOpen ? 'w-[420px]' : 'w-0', 'shrink-0 border-l border-zinc-800 transition-all duration-200 overflow-hidden flex flex-col')}>
        <SettingsPanel onGenerationStart={handleGenerationStart} onGenerationEnd={handleGenerationEnd} onImageGenerated={handleImageGenerated} />
        <div className="flex-1 overflow-hidden border-t border-zinc-800">
          <ImageHistory onSelectImage={handleSelectImage} />
        </div>
      </aside>
    </div>
  )
}