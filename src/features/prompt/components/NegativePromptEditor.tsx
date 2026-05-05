import { useCallback } from 'react'
import { Copy, AlignLeft, Filter } from 'lucide-react'
import { Button } from '@/shared/ui/components/button'
import { Badge } from '@/shared/ui/components/badge'
import { cn } from '@/shared/lib/cn'
import { useTranslation } from 'react-i18next'
import { normalizePromptText, dedupePromptText, mergePromptText } from '../utils/promptUtils'
import { useNegativePromptStore } from '../store/negativePromptStore'

const COMMON_NEGATIVE_TAGS = [
  'worst quality',
  'low quality',
  'blurry',
  'jpeg artifacts',
  'bad anatomy',
  'bad hands',
  'missing fingers',
  'extra limbs',
  'deformed',
  'ugly',
  'nsfw',
]

export interface NegativePromptEditorProps {
  className?: string
}

export function NegativePromptEditor({ className }: NegativePromptEditorProps) {
  const { t } = useTranslation()
  const { text, setText, clear } = useNegativePromptStore()

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).catch((e) => console.warn('Failed to copy to clipboard:', e))
  }, [text])

  const handleNormalize = useCallback(() => {
    setText(normalizePromptText(text))
  }, [text, setText])

  const handleDedupe = useCallback(() => {
    setText(dedupePromptText(text))
  }, [text, setText])

  const handleAddTag = useCallback(
    (tag: string) => {
      setText(mergePromptText(text, tag))
    },
    [text, setText]
  )

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-zinc-300">{t('prompt.negative')}</label>
        <span className="text-[10px] text-zinc-500 tabular-nums">
          {t('prompt.chars', { count: text.length })}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {COMMON_NEGATIVE_TAGS.map((tag) => (
          <Badge
            key={tag}
            variant="outline"
            className="cursor-pointer text-[10px] hover:bg-zinc-800"
            onClick={() => handleAddTag(tag)}
          >
            {tag}
          </Badge>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        className="w-full resize-y rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500"
        placeholder={t('prompt.placeholder')}
      />

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="xs"
          onClick={handleCopy}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
            <Copy className="size-3" />
          {t('prompt.copy')}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleNormalize}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
            <AlignLeft className="size-3" />
          {t('prompt.normalize')}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleDedupe}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
            <Filter className="size-3" />
          {t('prompt.dedupe')}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={clear}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
          {t('common.clear')}
        </Button>
      </div>
    </div>
  )
}