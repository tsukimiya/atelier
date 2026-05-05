import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useGenreData } from '@/features/tags/hooks/useGenreData'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { Button } from '@/shared/ui/components/button'
import { Badge } from '@/shared/ui/components/badge'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/components/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui/alert-dialog'
import { Input } from '@/shared/ui/components/input'
import type { GenreData } from '@/shared/types/tags'

export function GenreListPanel() {
  const { t } = useTranslation()
  const { genres: staticGenres } = useGenreData()
  const {
    customGenres,
    deletedStaticGenreIds,
    addGenre,
    updateGenre,
    deleteGenre,
    resetGenre,
    selectedManageGenreId,
    selectManageGenre,
    setManageTab,
  } = useGenreManagerStore()

  // Dialog state
  const [dialogMode, setDialogMode] = useState<'add' | 'edit' | null>(null)
  const [formId, setFormId] = useState('')
  const [formName, setFormName] = useState('')
  const [formNameJa, setFormNameJa] = useState('')
  const [formAccent, setFormAccent] = useState('#CCCCCC')
  const [formError, setFormError] = useState('')

  // AlertDialog state
  const [alertDialogOpen, setAlertDialogOpen] = useState(false)
  const [alertAction, setAlertAction] = useState<'delete' | 'reset' | null>(null)
  const [alertTargetId, setAlertTargetId] = useState<string | null>(null)

  // Merge static and custom genres, excluding deleted static genres
  const mergedGenres = useMemo(() => {
    const result: GenreData[] = []
    const addedIds = new Set<string>()

    // Add static genres (excluding deleted)
    for (const genre of staticGenres) {
      if (!deletedStaticGenreIds.includes(genre.id)) {
        // Use custom version if exists
        const custom = customGenres[genre.id]
        result.push(custom || genre)
        addedIds.add(genre.id)
      }
    }

    // Add custom genres that are not in static list
    for (const [id, genre] of Object.entries(customGenres)) {
      if (!addedIds.has(id)) {
        result.push(genre)
      }
    }

    return result
  }, [staticGenres, customGenres, deletedStaticGenreIds])

  // Check if a genre is custom (has custom version or is purely custom)
  const isCustom = (id: string): boolean => {
    return id in customGenres
  }

  // Check if a genre is a customized static genre (has custom version and exists in static)
  const isCustomizedStatic = (id: string): boolean => {
    return id in customGenres && staticGenres.some(g => g.id === id)
  }

  // Open add dialog
  const handleOpenAdd = () => {
    setDialogMode('add')
    setFormId('')
    setFormName('')
    setFormNameJa('')
    setFormAccent('#CCCCCC')
    setFormError('')
  }

  // Open edit dialog
  const handleOpenEdit = (genre: GenreData) => {
    setDialogMode('edit')
    setFormId(genre.id)
    setFormName(genre.name)
    setFormNameJa(genre.nameJa)
    setFormAccent(genre.accent)
    setFormError('')
  }

  // Validate form
  const validateForm = (): boolean => {
    if (!formId.trim()) {
      setFormError(t('mgmt.genreId') + ' is required')
      return false
    }
    if (!/^[a-z0-9_]+$/.test(formId)) {
      setFormError('ID must contain only lowercase letters, digits, and underscores')
      return false
    }
    if (!formName.trim()) {
      setFormError(t('mgmt.genreName') + ' is required')
      return false
    }
    if (!formNameJa.trim()) {
      setFormError(t('mgmt.genreNameJa') + ' is required')
      return false
    }
    if (!/^#[0-9A-Fa-f]{6}$/.test(formAccent)) {
      setFormError('Accent color must be a valid hex color (e.g., #FF0000)')
      return false
    }
    return true
  }

  // Save genre (add or edit)
  const handleSave = () => {
    if (!validateForm()) return

    const genreData: GenreData = {
      id: formId,
      name: formName,
      nameJa: formNameJa,
      accent: formAccent,
      tags: {
        tops: [],
        inners: [],
        outers: [],
        bottoms: [],
        socks: [],
        shoes: [],
        acc: [],
        bra: [],
        pants: [],
      },
    }

    if (dialogMode === 'add') {
      addGenre(genreData)
    } else if (dialogMode === 'edit') {
      updateGenre(formId, {
        name: formName,
        nameJa: formNameJa,
        accent: formAccent,
      })
    }

    setDialogMode(null)
  }

  // Open delete alert dialog
  const handleDeleteClick = (id: string) => {
    setAlertAction('delete')
    setAlertTargetId(id)
    setAlertDialogOpen(true)
  }

  // Open reset alert dialog
  const handleResetClick = (id: string) => {
    setAlertAction('reset')
    setAlertTargetId(id)
    setAlertDialogOpen(true)
  }

  // Confirm alert action
  const handleConfirmAlert = () => {
    if (!alertTargetId) return

    if (alertAction === 'delete') {
      deleteGenre(alertTargetId)
      if (selectedManageGenreId === alertTargetId) {
        selectManageGenre(null)
      }
    } else if (alertAction === 'reset') {
      resetGenre(alertTargetId)
    }

    setAlertDialogOpen(false)
    setAlertAction(null)
    setAlertTargetId(null)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-zinc-800">
        <h3 className="text-sm font-medium text-zinc-400">{t('mgmt.genres')}</h3>
      </div>

      {/* Genre List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {mergedGenres.map(genre => {
            const customized = isCustom(genre.id)
            const customizedStatic = isCustomizedStatic(genre.id)
            const isSelected = selectedManageGenreId === genre.id

            return (
              <div
                key={genre.id}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer',
                  isSelected ? 'bg-accent/10' : 'hover:bg-muted/50'
                )}
                onClick={() => selectManageGenre(genre.id)}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: genre.accent }}
                />
                <span className="flex-1 text-sm truncate">{genre.name}</span>
                {customized && (
                  <Badge variant="outline" className="text-xs">
                    {t('mgmt.customBadge')}
                  </Badge>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation()
                      handleOpenEdit(genre)
                    }}
                  >
                    <span className="sr-only">{t('mgmt.editGenre')}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                      <path d="m15 5 4 4" />
                    </svg>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation()
                      handleDeleteClick(genre.id)
                    }}
                  >
                    <span className="sr-only">{t('mgmt.deleteGenre')}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </Button>

                  {customizedStatic && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-zinc-400 hover:text-zinc-300"
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation()
                        handleResetClick(genre.id)
                      }}
                    >
                      <span className="sr-only">{t('mgmt.resetGenre')}</span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                        <path d="M21 3v5h-5" />
                        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                        <path d="M8 16H3v5" />
                      </svg>
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800 space-y-2">
        <Button onClick={handleOpenAdd} className="w-full" size="sm">
          {t('mgmt.addGenre')}
        </Button>
        <Button
          onClick={() => {
            selectManageGenre(null)
            setManageTab('common')
          }}
          variant="outline"
          className="w-full"
          size="sm"
        >
          {t('mgmt.commonTags')}
        </Button>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogMode !== null} onOpenChange={() => setDialogMode(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'add' ? t('mgmt.addGenre') : t('mgmt.editGenre')}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault()
              handleSave()
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('mgmt.genreId')}</label>
              <Input
                value={formId}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormId(e.target.value)}
                disabled={dialogMode === 'edit'}
                placeholder="e.g., casual"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('mgmt.genreName')}</label>
              <Input
                value={formName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormName(e.target.value)}
                placeholder="e.g., Casual"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('mgmt.genreNameJa')}</label>
              <Input
                value={formNameJa}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormNameJa(e.target.value)}
                placeholder="e.g., カジュアル"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('mgmt.accentColor')}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formAccent}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormAccent(e.target.value)}
                  className="h-8 w-8 rounded cursor-pointer"
                />
                <Input
                  value={formAccent}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormAccent(e.target.value)}
                  placeholder="#CCCCCC"
                  className="flex-1"
                />
              </div>
            </div>
            {formError && <p className="text-sm text-red-400">{formError}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogMode(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit">
                {dialogMode === 'add' ? t('mgmt.addGenre') : t('mgmt.editGenre')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete/Reset AlertDialog */}
      <AlertDialog open={alertDialogOpen} onOpenChange={setAlertDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {alertAction === 'delete' ? t('mgmt.confirmDelete') : t('mgmt.confirmReset')}
            </AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAlert}>
              {t('common.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
