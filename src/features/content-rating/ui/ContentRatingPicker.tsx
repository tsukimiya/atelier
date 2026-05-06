import { useTranslation } from 'react-i18next'
import { useTagStore } from '@/features/tags/store/tagStore'
import { RATING_LEVELS } from '../model/constants'
import type { ContentRatingLevel } from '../model/types'

interface Props {
  open: boolean
  onClose: () => void
}

export function ContentRatingPicker({ open, onClose }: Props) {
  const { t } = useTranslation()
  const setContentRating = useTagStore((s) => s.setContentRating)
  const contentRating = useTagStore((s) => s.contentRating)

  if (!open) return null

  const handleSelect = (level: ContentRatingLevel) => {
    if (contentRating !== 'general') {
      const confirmed = window.confirm(t('contentRating.confirmChange'))
      if (!confirmed) return
    }
    setContentRating(level)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-card p-6 shadow-2xl">
        <h2 className="mb-4 text-xl font-bold">
          {t('contentRating.selectRating')}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {RATING_LEVELS.map((level) => (
            <button
              key={level.id}
              onClick={() => handleSelect(level.id)}
              className={`rounded-lg bg-gradient-to-r ${level.gradientClasses} p-4 text-white transition hover:scale-105 ${
                contentRating === level.id ? 'ring-2 ring-white' : ''
              }`}
            >
              <div className="text-lg font-bold">{t(level.labelKey)}</div>
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-md bg-muted px-4 py-2 text-sm"
        >
          {t('common.cancel', 'Cancel')}
        </button>
      </div>
    </div>
  )
}
