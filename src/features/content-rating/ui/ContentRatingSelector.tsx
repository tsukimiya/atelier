import { useTranslation } from 'react-i18next'
import { useTagStore } from '@/features/tags/store/tagStore'
import { RATING_LEVELS } from '../model/constants'
import { Button } from '@/shared/ui/button'

interface Props {
  onOpenPicker: () => void
}

export function ContentRatingSelector({ onOpenPicker }: Props) {
  const { t } = useTranslation()
  const contentRating = useTagStore((s) => s.contentRating)
  const current = RATING_LEVELS.find((r) => r.id === contentRating) ?? RATING_LEVELS[0]

  return (
    <Button
      onClick={onOpenPicker}
      variant="outline"
      className={`bg-gradient-to-r ${current.gradientClasses} text-white border-0 hover:opacity-90`}
    >
      {t(current.labelKey)}
    </Button>
  )
}
