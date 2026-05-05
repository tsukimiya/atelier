import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Badge } from '@/shared/ui/components/badge'
import { Button } from '@/shared/ui/components/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible'
import { cn } from '@/shared/lib/cn'
import { useQualityStore } from '../store/qualityStore'

const QUALITY_TAGS = [
  'masterpiece',
  'best quality',
  'high quality',
  'normal quality',
  'low quality',
]

const STYLE_TAGS = [
  'manga style',
  'anime style',
  'CG style',
  'game style',
  'painting style',
  'illustration',
]

export interface QualityTagSelectorProps {
  className?: string
}

export function QualityTagSelector({ className }: QualityTagSelectorProps) {
  const { selectedTags, toggleTag, clearAll } = useQualityStore()
  const [isStyleOpen, setIsStyleOpen] = useState(false)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-zinc-300">Quality Tags</label>
        <Button
          variant="ghost"
          size="xs"
          onClick={clearAll}
          className="h-6 text-[10px] text-zinc-400 hover:text-zinc-200"
        >
          Clear All
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUALITY_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag)
          return (
            <Badge
              key={tag}
              variant={isSelected ? 'default' : 'outline'}
              className={cn(
                'cursor-pointer text-[10px] transition-colors',
                isSelected
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                  : 'hover:bg-zinc-800'
              )}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </Badge>
          )
        })}
      </div>

      <Collapsible open={isStyleOpen} onOpenChange={setIsStyleOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="xs"
            className="h-6 justify-start gap-1 text-[10px] text-zinc-400 hover:text-zinc-200"
          >
            {isStyleOpen ? (
              <ChevronDown className="size-3" />
            ) : (
              <ChevronRight className="size-3" />
            )}
            Style Tags
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">
          <div className="flex flex-wrap gap-1.5">
            {STYLE_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag)
              return (
                <Badge
                  key={tag}
                  variant={isSelected ? 'default' : 'outline'}
                  className={cn(
                    'cursor-pointer text-[10px] transition-colors',
                    isSelected
                      ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                      : 'hover:bg-zinc-800'
                  )}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </Badge>
              )
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}