import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { promptTemplates } from '../data/promptTemplates'
import { usePresetStore } from '../store/presetStore'
import { Button } from '@/shared/ui/components/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/components/select'

export function PresetTemplateSelector() {
  const { t } = useTranslation()
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')

  const handleApply = useCallback(() => {
    if (!selectedTemplateId) return
    const template = promptTemplates.find((tpl) => tpl.id === selectedTemplateId)
    if (template) {
      usePresetStore.getState().applyTemplate(template)
      setSelectedTemplateId('')
    }
  }, [selectedTemplateId])

  return (
    <div data-testid="preset-template-selector" className="flex flex-col gap-2">
      <label className="text-sm font-medium">
        {t('presets.templates.title', 'Templates')}
      </label>

      <div className="flex items-center gap-2">
        <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
          <SelectTrigger className="w-[260px]">
            <SelectValue placeholder={t('presets.templates.select', 'Select Template')} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>
                {t('presets.templates.title', 'Templates')}
              </SelectLabel>
              {promptTemplates.map((template) => (
                <SelectItem key={template.id} value={template.id}>
                  {template.nameJa || template.nameEn}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Button
          data-testid="apply-template-button"
          size="sm"
          onClick={handleApply}
          disabled={!selectedTemplateId}
        >
          {t('presets.templates.apply', 'Apply')}
        </Button>
      </div>
    </div>
  )
}
