import { useState, useRef, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/components/card'
import { Button } from '@/shared/ui/components/button'
import { Input } from '@/shared/ui/components/input'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Download, Upload, Save, Trash2, FolderOpen } from 'lucide-react'
import { PresetTemplateSelector } from './PresetTemplateSelector'
import { Separator } from '@/shared/ui/components/separator'
import { usePresetStore } from '../store/presetStore'
import { captureCurrentState, applyPreset } from '../utils/presetSerializer'

export function PresetManager() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const presets = usePresetStore((s) => s.presets)
  const savePreset = usePresetStore((s) => s.savePreset)
  const deletePreset = usePresetStore((s) => s.deletePreset)
  const exportAll = usePresetStore((s) => s.exportAll)
  const importAll = usePresetStore((s) => s.importAll)

  const filtered = useMemo(() => {
    if (!search.trim()) return presets
    const q = search.toLowerCase()
    return presets.filter((p) => p.name.toLowerCase().includes(q))
  }, [presets, search])

  const handleSave = () => {
    const state = captureCurrentState()
    savePreset(state)
  }

  const handleLoad = (id: string) => {
    const preset = usePresetStore.getState().presets.find((p) => p.id === id)
    if (preset) {
      applyPreset(preset)
    }
  }

  const handleExport = () => {
    const json = exportAll()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `atelier-presets-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importAll(reader.result)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('presets.title')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PresetTemplateSelector />
        <Separator />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder={t('presets.searchPlaceholder', 'Search presets...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-[120px] flex-1"
          />
          <Button onClick={handleSave} size="sm">
            <Save className="size-4" />
            {t('presets.save')}
          </Button>
          <Button onClick={handleImportClick} variant="outline" size="sm">
            <Upload className="size-4" />
            {t('presets.import')}
          </Button>
          <Button onClick={handleExport} variant="outline" size="sm" disabled={presets.length === 0}>
            <Download className="size-4" />
            {t('presets.export')}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Preset list */}
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {presets.length === 0 ? t('presets.noPresetsSaved', 'No presets saved yet.') : t('presets.noMatch', 'No presets match your search.')}
          </p>
        ) : (
          <ScrollArea className="h-64 pr-2">
            <div className="space-y-2">
              {filtered.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{preset.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(preset.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="ml-2 flex shrink-0 gap-1">
                    <Button onClick={() => handleLoad(preset.id)} variant="ghost" size="xs">
                      <FolderOpen className="size-4" />
                      {t('presets.load')}
                    </Button>
                    <Button onClick={() => deletePreset(preset.id)} variant="ghost" size="xs">
                      <Trash2 className="size-4" />
                      {t('presets.delete')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
