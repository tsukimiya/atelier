import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGenreData } from '@/features/tags/hooks/useGenreData'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { OUTFIT_CATEGORIES } from '@/features/genre-manager/schemas'
import { Button } from '@/shared/ui/components/button'
import { Badge } from '@/shared/ui/components/badge'
import { Input } from '@/shared/ui/components/input'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/components/tabs'
import { Dialog, DialogContent } from '@/shared/ui/components/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/shared/ui/alert-dialog'
import type { TagItem } from '@/shared/types/tags'

interface TagEditorPanelProps {
  genreId: string
}

export function TagEditorPanel({ genreId }: TagEditorPanelProps) {
  const { t } = useTranslation()
  const { genres } = useGenreData()
  const genre = genres.find(g => g.id === genreId)
  const { customGenres, addTag, updateTag, deleteTag, resetGenre } = useGenreManagerStore()
  const isCustom = genreId in customGenres

  const [activeCategory, setActiveCategory] = useState<string>('tops')
  const [newTagText, setNewTagText] = useState('')
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editForm, setEditForm] = useState<TagItem>({ t: '' })
  const [editingCat, setEditingCat] = useState<string>('')
  const [editingIdx, setEditingIdx] = useState<number>(-1)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ cat: string; idx: number } | null>(null)

  const handleAddTag = () => {
    if (!newTagText.trim()) return
    addTag(genreId, activeCategory, { t: newTagText.trim() })
    setNewTagText('')
  }

  const handleEditTag = (cat: string, idx: number, tag: TagItem) => {
    setEditingCat(cat)
    setEditingIdx(idx)
    setEditForm({ ...tag })
    setEditDialogOpen(true)
  }

  const handleSaveTagEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editForm.t.trim()) return
    updateTag(genreId, editingCat, editingIdx, editForm as TagItem)
    setEditDialogOpen(false)
  }

  const handleDeleteTag = (cat: string, idx: number) => {
    setDeleteTarget({ cat, idx })
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteTag(genreId, deleteTarget.cat, deleteTarget.idx)
      setDeleteDialogOpen(false)
      setDeleteTarget(null)
    }
  }

  const handleResetGenre = () => {
    setResetDialogOpen(true)
  }

  const confirmReset = () => {
    resetGenre(genreId)
    setResetDialogOpen(false)
  }

  if (!genre) {
    return (
      <div className="h-full flex items-center justify-center text-zinc-500">
        {t('mgmt.selectGenre')}
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-100">
      {/* Header */}
      <div className="p-3 border-b border-zinc-800 flex items-center gap-3">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: genre.accent }} />
        <h3 className="text-sm font-medium">{genre.name}</h3>
        <div className="flex-1" />
        {isCustom && (
          <Button size="sm" variant="outline" onClick={handleResetGenre}>
            {t('mgmt.resetGenre')}
          </Button>
        )}
      </div>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="flex-1 flex flex-col">
        <div className="px-3 pt-2">
          <ScrollArea className="w-full">
            <TabsList className="h-auto flex-wrap gap-1 bg-transparent p-0">
              {OUTFIT_CATEGORIES.map(cat => (
                <TabsTrigger
                  key={cat.key}
                  value={cat.key}
                  className="relative px-3 py-1.5 text-sm"
                >
                  {cat.labelJa}
                </TabsTrigger>
              ))}
            </TabsList>
          </ScrollArea>
        </div>

        {/* Tag grid per category */}
        <div className="flex-1 overflow-auto p-3">
          {OUTFIT_CATEGORIES.map(cat => (
            <TabsContent key={cat.key} value={cat.key} className="mt-0">
              <div className="flex flex-wrap gap-2">
                {genre.tags[cat.key as keyof typeof genre.tags]?.length === 0 && (
                  <p className="text-sm text-zinc-500">{t('mgmt.noTags')}</p>
                )}
                {genre.tags[cat.key as keyof typeof genre.tags]?.map((tag: TagItem, i: number) => (
                  <div key={i} className="flex items-center gap-1 group">
                    <Badge variant="outline" className="pr-1">
                      {tag.c && (
                        <span
                          className="w-2 h-2 rounded-full mr-1"
                          style={{ backgroundColor: tag.c }}
                        />
                      )}
                      {tag.t}
                    </Badge>
                    <button
                      className="opacity-0 group-hover:opacity-100 text-xs text-zinc-400 hover:text-zinc-200"
                      onClick={() => handleEditTag(cat.key, i, tag)}
                    >
                      ✎
                    </button>
                    <button
                      className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-300"
                      onClick={() => handleDeleteTag(cat.key, i)}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </div>
      </Tabs>

      {/* Footer — Add Tag input */}
      <div className="p-3 border-t border-zinc-800 flex gap-2">
        <Input
          placeholder={`${t('mgmt.tagText')}...`}
          value={newTagText}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTagText(e.target.value)}
          className="flex-1"
        />
        <Button
          size="sm"
          onClick={handleAddTag}
          disabled={!newTagText.trim()}
        >
          {t('mgmt.addTag')}
        </Button>
      </div>

      {/* Edit Tag Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSaveTagEdit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                {t('mgmt.tagText')} *
              </label>
              <Input
                value={editForm.t}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm(prev => ({ ...prev, t: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Color (optional)
              </label>
              <Input
                value={editForm.c ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm(prev => ({ ...prev, c: e.target.value || undefined }))}
                placeholder="#FF0000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Quality (optional)
              </label>
              <Input
                value={editForm.q ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm(prev => ({ ...prev, q: e.target.value || undefined }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Mode (optional)
              </label>
              <Input
                value={editForm.m ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm(prev => ({ ...prev, m: e.target.value || undefined }))}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!editForm.t.trim()}>
                Save
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('mgmt.confirmDelete')}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('mgmt.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              {t('mgmt.deleteTag')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset confirmation */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('mgmt.confirmReset')}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('mgmt.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReset}>
              {t('mgmt.resetGenre')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}