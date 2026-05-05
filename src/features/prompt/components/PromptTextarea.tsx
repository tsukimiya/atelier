import { useCallback } from 'react'
import { Copy, AlignLeft, Filter } from 'lucide-react'
import { Button } from '@/shared/ui/components/button'
import { cn } from '@/shared/lib/cn'
import { normalizePromptText, dedupePromptText } from '../utils/promptUtils'

export interface PromptTextareaProps {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}

export function PromptTextarea({
  label,
  value,
  onChange,
  className,
}: PromptTextareaProps) {
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(value).catch((e) => console.warn('Failed to copy to clipboard:', e))
  }, [value])

  const handleNormalize = useCallback(() => {
    onChange(normalizePromptText(value))
  }, [value, onChange])

  const handleDedupe = useCallback(() => {
    onChange(dedupePromptText(value))
  }, [value, onChange])

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-zinc-300">{label}</label>
        <span className="text-[10px] text-zinc-500 tabular-nums">
          {value.length} chars
        </span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full resize-y rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-500"
      />
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="xs"
          onClick={handleCopy}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
          <Copy className="size-3" />
          Copy
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleNormalize}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
          <AlignLeft className="size-3" />
          Normalize
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleDedupe}
          className="h-6 gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
          <Filter className="size-3" />
          Dedupe
        </Button>
      </div>
    </div>
  )
}
