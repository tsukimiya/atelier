import { useState, useCallback, useMemo, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Copy } from 'lucide-react'
import { Button } from '@/shared/ui/components/button'
import { PromptTextarea } from './PromptTextarea'
import { NegativePromptEditor } from './NegativePromptEditor'
import { QualityTagSelector } from './QualityTagSelector'
import { AutocompletePanel } from '@/features/autocomplete/components/AutocompletePanel'
import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { usePromptBuilder, type PromptSections } from '../hooks/usePromptBuilder'
import { useManualSectionsStore } from '../store/manualSectionsStore'
import { mergePromptText } from '../utils/promptUtils'

const SECTION_KEYS: (keyof PromptSections)[] = [
  'quality',
  'character',
  'outfit',
  'environment',
  'pose',
  'r18',
]

export function PromptBuilder() {
  const { t } = useTranslation()
  const { buildAutoPrompt, buildFullPrompt } = usePromptBuilder()
  const [autoSync, setAutoSync] = useState(true)
  const manualSections = useManualSectionsStore((s) => s.sections)
  const setSection = useManualSectionsStore((s) => s.setSection)

  const sectionLabels = useMemo<Record<keyof PromptSections, string>>(() => ({
    quality: t('prompt.quality'),
    character: t('prompt.character'),
    outfit: t('prompt.outfit'),
    environment: t('prompt.environment'),
    pose: t('prompt.pose'),
    r18: t('prompt.r18'),
  }), [t])

  const autoSections = useMemo(() => buildAutoPrompt(), [buildAutoPrompt])

  const displaySections = useMemo<PromptSections>(() => {
    if (!autoSync) return manualSections
    return {
      quality: mergePromptText(autoSections.quality, manualSections.quality),
      character: mergePromptText(autoSections.character, manualSections.character),
      outfit: mergePromptText(autoSections.outfit, manualSections.outfit),
      environment: mergePromptText(autoSections.environment, manualSections.environment),
      pose: mergePromptText(autoSections.pose, manualSections.pose),
      r18: mergePromptText(autoSections.r18, manualSections.r18),
    }
  }, [autoSync, autoSections, manualSections])

  const fullPrompt = useMemo(
    () => buildFullPrompt(manualSections, autoSections),
    [buildFullPrompt, manualSections, autoSections],
  )

  useEffect(() => {
    useSettingsStore.getState().updateSettings({ fullPrompt })
  }, [fullPrompt])

  const handleSectionChange = useCallback(
    (key: keyof PromptSections) => (value: string) => {
      setSection(key, value)
    },
    [setSection],
  )

  const handleCopyFull = useCallback(() => {
    navigator.clipboard.writeText(fullPrompt).catch((e) => console.warn('Failed to copy to clipboard:', e))
  }, [fullPrompt])

  const handleInsertTag = useCallback(
    (section: string, tag: string) => {
      const key = section as keyof PromptSections
      setSection(
        key,
        mergePromptText(manualSections[key], tag),
      )
    },
    [setSection, manualSections],
  )

  return (
    <div className="flex h-full flex-col gap-4 overflow-auto p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-zinc-100 shrink-0">{t('prompt.builder')}</h2>
        <AutocompletePanel onInsertTag={handleInsertTag} />
        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none shrink-0">
          <input
            type="checkbox"
            checked={autoSync}
            onChange={(e) => setAutoSync(e.target.checked)}
            className="size-3.5 rounded border-zinc-600 bg-zinc-800 accent-zinc-100"
          />
          {t('prompt.autoSync')}
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <QualityTagSelector />
        {SECTION_KEYS.map((key) => (
          <PromptTextarea
            key={key}
            label={sectionLabels[key]}
            value={displaySections[key]}
            onChange={handleSectionChange(key)}
          />
        ))}
        <NegativePromptEditor />
      </div>

      <div className="flex flex-col gap-2 rounded-md border border-zinc-700 bg-zinc-900 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">{t('prompt.fullPrompt')}</span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="xs"
              onClick={handleCopyFull}
              className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
            >
              <Copy className="size-3" />
              {t('prompt.copyFull')}
            </Button>
          </div>
        </div>
        <pre className="min-h-[4rem] whitespace-pre-wrap rounded bg-zinc-950 px-3 py-2 text-[11px] leading-relaxed text-zinc-300">
          {fullPrompt || t('prompt.noContent')}
        </pre>
      </div>
    </div>
  )
}
