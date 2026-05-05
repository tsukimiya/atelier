import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/components/button'
import { Card, CardContent } from '@/shared/ui/components/card'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Trash2, RotateCcw, Download } from 'lucide-react'
import { useHistoryStore, type HistoryEntry } from '../store/historyStore'
import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/shared/ui/components/dialog'

interface ImageHistoryProps {
  onSelectImage: (entry: HistoryEntry) => void
}

function formatRelativeTime(timestamp: string, t: (key: string, options?: Record<string, unknown>) => string): string {
  const now = new Date()
  const date = new Date(timestamp)
  const diffMs = now.getTime() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) return t('common.justNow', { defaultValue: 'just now' })
  if (diffMin < 60) return t('common.minAgo', { defaultValue: '{{count}} min ago', count: diffMin })
  if (diffHour < 24) return t('common.hourAgo', { defaultValue: '{{count}} hour ago', count: diffHour })
  if (diffDay < 7) return t('common.dayAgo', { defaultValue: '{{count}} day ago', count: diffDay })
  return date.toLocaleDateString()
}

export function ImageHistory({ onSelectImage }: ImageHistoryProps) {
  const { t } = useTranslation()
  const { entries, deleteEntry, clearHistory } = useHistoryStore()
  const { updateSettings } = useSettingsStore()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null)

  const handleReapply = (entry: HistoryEntry) => {
    updateSettings({
      samplerName: entry.sampler,
      steps: entry.steps,
      cfgScale: entry.cfg,
      seed: entry.seed,
      width: entry.width,
      height: entry.height,
    })
  }

  const handleDownload = (entry: HistoryEntry) => {
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${entry.imageBase64}`
    link.download = `atelier-${entry.id}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const confirmDelete = (id: string) => {
    setEntryToDelete(id)
    setDeleteDialogOpen(true)
  }

  const executeDelete = () => {
    if (entryToDelete) {
      deleteEntry(entryToDelete)
      setDeleteDialogOpen(false)
      setEntryToDelete(null)
    }
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-zinc-700 rounded-lg bg-zinc-900">
        <p className="text-sm text-zinc-500">{t('history.noHistory')}</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-zinc-800">
        <h2 className="text-sm font-semibold">{t('history.title')}</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearHistory}
          className="text-zinc-400 hover:text-zinc-200"
        >
          {t('history.clearAll', 'Clear All')}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="grid grid-cols-2 gap-3 p-4">
          {entries.map((entry) => (
            <Card key={entry.id} className="bg-zinc-900 border-zinc-800 overflow-hidden">
              <div 
                className="relative aspect-square cursor-pointer group"
                onClick={() => onSelectImage(entry)}
              >
                <img
                  src={`data:image/png;base64,${entry.imageBase64}`}
                  alt={t('gallery.generatedImageIdAlt', { defaultValue: 'Generated image {{id}}', id: entry.id })}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Download className="h-6 w-6 text-white" />
                </div>
              </div>
              <CardContent className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-zinc-400">
                    {formatRelativeTime(entry.timestamp, t)}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {entry.sampler} • {entry.seed}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 line-clamp-2 mb-3">
                  {entry.prompt.substring(0, 50)}
                  {entry.prompt.length > 50 ? '...' : ''}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleReapply(entry)
                    }}
                    className="flex-1 gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t('history.reapply')}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDownload(entry)
                    }}
                    className="gap-1"
                    aria-label={t('common.download', 'Download')}
                  >
                    <Download className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      confirmDelete(entry.id)
                    }}
                    className="text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('history.deleteTitle', 'Delete Image')}</DialogTitle>
            <DialogDescription>
              {t('history.deleteDescription', 'Are you sure you want to delete this image from your history? This action cannot be undone.')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="destructive" onClick={executeDelete}>
              {t('common.delete', 'Delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}