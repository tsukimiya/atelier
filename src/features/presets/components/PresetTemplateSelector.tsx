import { useState, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import type { PromptTemplate } from '@atelier/data'
import { usePresetStore } from '../store/presetStore'
import { useTemplateStore } from '../store/templateStore'
import { Button } from '@/shared/ui/components/button'
import { Input } from '@/shared/ui/components/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/components/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/shared/ui/components/dialog'

export function PresetTemplateSelector() {
  const { t } = useTranslation()
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<PromptTemplate | null>(null)
  const [formName, setFormName] = useState('')
  const [formPrompt, setFormPrompt] = useState('')
  const [formNegPrompt, setFormNegPrompt] = useState('')

  const customTemplates = useTemplateStore((s) => s.customTemplates)
  const addTemplate = useTemplateStore((s) => s.addTemplate)
  const updateTemplate = useTemplateStore((s) => s.updateTemplate)
  const deleteTemplate = useTemplateStore((s) => s.deleteTemplate)

  const builtinTemplates: PromptTemplate[] = []

  const allTemplates = useMemo(
    () => [...builtinTemplates, ...customTemplates],
    [customTemplates],
  )

  const selectedTemplate = useMemo(
    () => allTemplates.find((tpl) => tpl.id === selectedTemplateId) ?? null,
    [selectedTemplateId, allTemplates],
  )

  const isSelectedCustom = useMemo(
    () => (selectedTemplate ? customTemplates.some((t) => t.id === selectedTemplate.id) : false),
    [selectedTemplate, customTemplates],
  )

  const handleApply = useCallback(() => {
    if (!selectedTemplateId) return
    const template = allTemplates.find((tpl) => tpl.id === selectedTemplateId)
    if (template) {
      usePresetStore.getState().applyTemplate(template)
      setSelectedTemplateId('')
    }
  }, [selectedTemplateId, allTemplates])

  const handleOpenAdd = useCallback(() => {
    setEditingTemplate(null)
    setFormName('')
    setFormPrompt('')
    setFormNegPrompt('')
    setDialogOpen(true)
  }, [])

  const handleOpenEdit = useCallback(() => {
    if (!selectedTemplate) return
    setEditingTemplate(selectedTemplate)
    setFormName(selectedTemplate.nameJa || selectedTemplate.nameEn)
    setFormPrompt(selectedTemplate.prompt)
    setFormNegPrompt(selectedTemplate.negativePrompt)
    setDialogOpen(true)
  }, [selectedTemplate])

  const handleSave = useCallback(() => {
    const name = formName.trim()
    const prompt = formPrompt.trim()
    if (!name || !prompt) return

    if (editingTemplate) {
      updateTemplate(editingTemplate.id, {
        nameJa: name,
        nameEn: '',
        prompt,
        negativePrompt: formNegPrompt.trim(),
      })
    } else {
      addTemplate({
        nameJa: name,
        nameEn: '',
        prompt,
        negativePrompt: formNegPrompt.trim(),
      })
    }
    setDialogOpen(false)
  }, [editingTemplate, formName, formPrompt, formNegPrompt, addTemplate, updateTemplate])

  const handleDelete = useCallback(() => {
    if (!selectedTemplate) return
    deleteTemplate(selectedTemplate.id)
    setSelectedTemplateId('')
  }, [selectedTemplate, deleteTemplate])

  return (
    <div data-testid="preset-template-selector" className="flex flex-col gap-2">
      <label className="text-sm font-medium">
        {t('presets.templates.title', 'Templates')}
      </label>

      <div className="flex items-center gap-2">
        <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
          <SelectTrigger className="flex-1 min-w-0">
            <SelectValue placeholder={t('presets.templates.select', 'Select Template')} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{t('presets.templates.builtin', 'Built-in')}</SelectLabel>
              {builtinTemplates.length === 0 ? (
                <SelectItem value="_empty_" disabled>
                  {t('presets.templates.empty', 'No templates available')}
                </SelectItem>
              ) : (
                builtinTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.nameJa || template.nameEn}
                  </SelectItem>
                ))
              )}
            </SelectGroup>
            {customTemplates.length > 0 && (
              <SelectGroup>
                <SelectLabel>{t('presets.templates.custom', 'Custom')}</SelectLabel>
                {customTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.nameJa || template.nameEn}
                  </SelectItem>
                ))}
              </SelectGroup>
            )}
          </SelectContent>
        </Select>

        <Button
          data-testid="apply-template-button"
          size="sm"
          onClick={handleApply}
          disabled={!selectedTemplateId}
          className="shrink-0"
        >
          {t('presets.templates.apply', 'Apply')}
        </Button>
        <Button
          data-testid="add-template-button"
          size="sm"
          variant="outline"
          onClick={handleOpenAdd}
          className="shrink-0"
        >
          <Plus className="size-4" />
        </Button>
      </div>

      {/* 選択中テンプレートのプレビュー */}
      {selectedTemplate && (
        <div className="space-y-1.5 rounded-md border bg-muted/40 p-2.5 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="mb-0.5 font-medium text-muted-foreground">
                {t('presets.templates.promptLabel', 'Prompt')}
              </p>
              <p className="break-all leading-relaxed">
                {selectedTemplate.prompt || t('presets.noMatch', '(empty)')}
              </p>
            </div>
            {isSelectedCustom && (
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="xs" onClick={handleOpenEdit}>
                  <Pencil className="size-3" />
                </Button>
                <Button variant="ghost" size="xs" onClick={handleDelete}>
                  <Trash2 className="size-3" />
                </Button>
              </div>
            )}
          </div>
          {selectedTemplate.negativePrompt && (
            <div>
              <p className="mb-0.5 font-medium text-muted-foreground">
                {t('presets.templates.negativeLabel', 'Negative Prompt')}
              </p>
              <p className="break-all leading-relaxed">
                {selectedTemplate.negativePrompt}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 追加・編集ダイアログ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingTemplate
                ? t('presets.templates.editTitle', 'Edit Template')
                : t('presets.templates.addTitle', 'Add Template')}
            </DialogTitle>
            <DialogDescription>
              {editingTemplate
                ? t('presets.templates.editDescription', 'Edit the template content.')
                : t('presets.templates.addDescription', 'Create a new prompt template.')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium">
                {t('presets.templates.nameLabel', 'Name')}
              </label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder={t('presets.templates.namePlaceholder', 'Template name')}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">
                {t('presets.templates.promptLabel', 'Prompt')}
              </label>
              <textarea
                value={formPrompt}
                onChange={(e) => setFormPrompt(e.target.value)}
                placeholder={t('presets.templates.promptPlaceholder', 'prompt tags...')}
                rows={4}
                className="mt-1 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="text-sm font-medium">
                {t('presets.templates.negativeLabel', 'Negative Prompt')}
              </label>
              <textarea
                value={formNegPrompt}
                onChange={(e) => setFormNegPrompt(e.target.value)}
                placeholder={t('presets.templates.negativePlaceholder', 'negative tags...')}
                rows={2}
                className="mt-1 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {t('presets.templates.cancel', 'Cancel')}
            </Button>
            <Button onClick={handleSave} disabled={!formName.trim() || !formPrompt.trim()}>
              {t('presets.templates.save', 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
