import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { COMMON_CATEGORIES } from '@/features/genre-manager/schemas'
import { getMergedCommonTags } from '@/features/genre-manager/lib/mergeGenreData'
import { Button } from '@/shared/ui/components/button'
import { Badge } from '@/shared/ui/components/badge'
import { Input } from '@/shared/ui/components/input'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/components/tabs'
import { Dialog, DialogContent } from '@/shared/ui/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/ui/alert-dialog'
import type { TagItem } from '@/shared/types/tags'
import commonDataStatic from '@/data/common/character.json'
import characterCountData from '@/data/common/character-count.json'
import lightingData from '@/data/common/lighting.json'
import backgroundsData from '@/data/common/backgrounds.json'
import compositionsData from '@/data/common/compositions.json'

export function CommonTagEditorPanel() {
  const { t } = useTranslation()
  const customCommonTags = useGenreManagerStore(s => s.customCommonTags)
  const deletedCommonCategories = useGenreManagerStore(s => s.deletedCommonCategories)
  const { addCommonTag, updateCommonTag, deleteCommonTag, resetCommonCategory } = useGenreManagerStore()

  const [activeCategory, setActiveCategory] = useState<string>(COMMON_CATEGORIES[0].key)
  const [newTagText, setNewTagText] = useState('')
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editForm, setEditForm] = useState<TagItem>({ t: '' })
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)

  const allStaticData = useMemo(() => ({
    ...commonDataStatic as Record<string, TagItem[]>,
    ...characterCountData as Record<string, TagItem[]>,
    ...lightingData as Record<string, TagItem[]>,
    ...backgroundsData as Record<string, TagItem[]>,
    ...compositionsData as Record<string, TagItem[]>,
  }), [])

  const commonData = useMemo(() =>
    getMergedCommonTags(allStaticData,
      customCommonTags, deletedCommonCategories),
    [allStaticData, customCommonTags, deletedCommonCategories]
  )

  const currentTags = commonData[activeCategory] || []

  const handleAddTag = () => {
    if (!newTagText.trim()) return
    addCommonTag(activeCategory, { t: newTagText.trim() })
    setNewTagText('')
  }

  const handleEditTag = () => {
    if (editingIdx === null || !editForm.t.trim()) return
    updateCommonTag(activeCategory, editingIdx, editForm)
    setEditDialogOpen(false)
    setEditForm({ t: '' })
    setEditingIdx(null)
  }

  const handleDeleteTag = () => {
    if (deleteTarget === null) return
    deleteCommonTag(activeCategory, deleteTarget)
    setDeleteDialogOpen(false)
    setDeleteTarget(null)
  }

  const handleResetCategory = () => {
    resetCommonCategory(activeCategory)
  }

  const openEditDialog = (idx: number, tag: TagItem) => {
    setEditingIdx(idx)
    setEditForm({ ...tag })
    setEditDialogOpen(true)
  }

  const openDeleteDialog = (idx: number) => {
    setDeleteTarget(idx)
    setDeleteDialogOpen(true)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">{t('mgmt.commonTags')}</h2>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="flex-1 flex flex-col">
        <div className="px-4 pt-4">
          <ScrollArea className="w-full">
            <TabsList className="grid grid-cols-4 w-full">
              {COMMON_CATEGORIES.map((cat) => (
                <TabsTrigger key={cat.key} value={cat.key}>
                  {t(`mgmt.category.${cat.key}`, cat.labelJa)}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
        </div>

        {COMMON_CATEGORIES.map((cat) => (
          <TabsContent key={cat.key} value={cat.key} className="flex-1 flex flex-col m-0">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-medium">{t(`mgmt.category.${cat.key}`, cat.labelJa)}</h3>
              <Button variant="outline" size="sm" onClick={handleResetCategory}>
                {t('mgmt.resetGenre')}
              </Button>
            </div>

            <div className="p-4 border-b">
              <div className="flex gap-2">
                <Input
                  value={newTagText}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTagText(e.target.value)}
                  placeholder={t('mgmt.tagText')}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleAddTag()}
                />
                <Button onClick={handleAddTag}>{t('mgmt.addTag')}</Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              {currentTags.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  {t('mgmt.noTags')}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {currentTags.map((tag, idx) => (
                    <Badge
                      key={idx}
                      variant="secondary"
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={() => openEditDialog(idx, tag)}
                    >
                      {tag.t}
                      <button
                        className="ml-1 text-xs hover:text-destructive"
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation()
                          openDeleteDialog(idx)
                        }}
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <div className="space-y-4">
            <Input
              value={editForm.t}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({ ...editForm, t: e.target.value })}
              placeholder={t('mgmt.tagText')}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={handleEditTag}>{t('mgmt.editTag')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('mgmt.confirmDelete')}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTag}>
              {t('mgmt.deleteTag')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}