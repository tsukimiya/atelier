import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { useTagStore } from '@/features/tags/store/tagStore'
import { useUIStore } from '@/features/tags/store/uiStore'
import { useGenreData } from '@/features/tags/hooks/useGenreData'
import { Slider } from '@/shared/ui/components/slider'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Button } from '@/shared/ui/components/button'
import { Package } from 'lucide-react'
import { RATING_SIDEBAR_STYLES } from '@/features/content-rating/model/constants'
import { loadRatingData } from '@/features/content-rating/api/loadRatingData'
import type { ContentRatingLevel } from '@/features/content-rating/model/types'

interface GenreSidebarProps {
  onOpenPlugins?: () => void
}

export function GenreSidebar({ onOpenPlugins }: GenreSidebarProps) {
  const { genres } = useGenreData()
  const { selectedGenre, selectGenre, contentRating, setContentRating, genreWeight, setGenreWeight, ratingTagData } = useTagStore()
  const { language, setLanguage } = useUIStore()
  const { t } = useTranslation()

  // 初回マウント時に永続化された contentRating のデータをロード
  useEffect(() => {
    if (contentRating !== 'general' && !ratingTagData) {
      loadRatingData(contentRating).then((data) => {
        useTagStore.setState({ ratingTagData: data })
      })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ジャンルが0件の場合はガイダンスを表示
  if (genres.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-4">
        <Package className="w-8 h-8 text-zinc-600" />
        <p className="text-sm text-zinc-500 text-center">
          ジャンルがありません
        </p>
        {onOpenPlugins && (
          <button
            onClick={onOpenPlugins}
            className="text-xs text-accent-foreground hover:text-primary hover:underline"
          >
            プラグインを追加
          </button>
        )}
      </div>
    )
  }

  const contentRatingLevels = [
    { id: 'general', label: t('sidebar.none') },
    { id: 'r15', label: t('sidebar.r15') },
    { id: 'r18', label: t('sidebar.r18') },
    { id: 'r18plus', label: t('sidebar.r18plus') },
  ]

  // レーティングカテゴリを仮想ジャンルとして変換
  const ratingCategories = contentRating !== 'general' && ratingTagData && !ratingTagData.error
    ? ratingTagData.categories.map((cat) => ({
      id: `rating:${cat.name}`,
      name: cat.name,
    }))
    : []

  const ratingStyle = contentRating !== 'general'
    ? RATING_SIDEBAR_STYLES[contentRating as Exclude<ContentRatingLevel, 'general'>]
    : null

  return (
    <div className="h-full flex flex-col p-3">
      <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3 px-2">{t('sidebar.genres')}</h2>
      
      <ScrollArea className="flex-1 -mx-2">
        <div className="space-y-1 px-2">
          {genres.map((genre) => {
            const isSelected = selectedGenre === genre.id
            return (
              <button
                key={genre.id}
                onClick={() => selectGenre(genre.id)}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-md transition-all duration-200',
                  'flex items-center gap-3 relative',
                  isSelected
                    ? 'bg-accent/10 text-accent-foreground'
                    : 'hover:bg-muted/50 text-muted-foreground hover:text-foreground',
                )}
                style={{
                  '--genre-accent': genre.accent,
                  borderLeftWidth: '3px',
                  borderLeftColor: isSelected ? genre.accent : 'transparent',
                } as React.CSSProperties}
              >
                <div 
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: genre.accent }}
                />
                <span className="text-sm font-medium truncate">
                  {language === 'ja' ? genre.nameJa : genre.name}
                </span>
              </button>
            )
          })}

          {/* レーティングカテゴリの仮想ジャンル */}
          {ratingCategories.length > 0 && ratingStyle && (
            <>
              <div className="pt-3 pb-1 px-1">
                <span className={cn('text-[10px] font-semibold uppercase tracking-wider', ratingStyle.textClass)}>
                  {t(`contentRating.${contentRating}`, contentRating.toUpperCase())}
                </span>
              </div>
              {ratingCategories.map((cat) => {
                const isSelected = selectedGenre === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => selectGenre(cat.id)}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-md transition-all duration-200',
                      'flex items-center gap-3 relative',
                      ratingStyle.bgClass,
                      isSelected ? ratingStyle.textClass : 'text-muted-foreground hover:text-foreground',
                      isSelected && 'ring-1 ring-inset',
                    )}
                    style={{
                      borderLeftWidth: '3px',
                      borderLeftColor: isSelected ? undefined : 'transparent',
                      // ring-1 の色は borderClass の色に合わせる
                      ...(isSelected ? { '--tw-ring-color': 'currentColor' } as React.CSSProperties : {}),
                    } as React.CSSProperties}
                  >
                    <div className={cn('w-2 h-2 rounded-full flex-shrink-0', ratingStyle.dotClass)} />
                    <span className="text-sm font-medium truncate">
                      {cat.name}
                    </span>
                  </button>
                )
              })}
            </>
          )}
        </div>
      </ScrollArea>

      <div className="mt-4 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">{t('sidebar.genreWeight', { defaultValue: 'Genre Weight' })}</label>
            <span className="text-xs text-muted-foreground">{genreWeight.toFixed(1)}</span>
          </div>
          <Slider
            value={[genreWeight]}
            onValueChange={([value]) => setGenreWeight(value)}
            min={0.5}
            max={2.0}
            step={0.1}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">{t('sidebar.contentRating')}</label>
          <div className="grid grid-cols-2 gap-1">
            {contentRatingLevels.map((mode) => (
              <Button
                key={mode.id}
                variant={contentRating === mode.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setContentRating(mode.id as ContentRatingLevel)}
                className="text-xs h-7"
              >
                {mode.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
            className="w-full text-xs"
          >
            {language === 'ja' ? t('common.langEn', { defaultValue: 'English' }) : t('common.langJa', { defaultValue: '日本語' })}
          </Button>
        </div>
      </div>
    </div>
  )
}
