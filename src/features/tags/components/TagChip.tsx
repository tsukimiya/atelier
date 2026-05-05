import { Badge } from '@/shared/ui/components/badge'
import { Slider } from '@/shared/ui/components/slider'
import type { TagItem } from '@/shared/types/tags'

interface TagChipProps {
  tag: TagItem
  selected: boolean
  weight: number
  onToggle: () => void
  onWeightChange: (w: number) => void
}

export function TagChip({ tag, selected, weight, onToggle, onWeightChange }: TagChipProps) {
  return (
    <div className="relative group">
      <Badge
        variant={selected ? 'default' : 'outline'}
        className="cursor-pointer transition-colors"
        onClick={onToggle}
      >
        {tag.c && <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: tag.c }} />}
        {tag.t}
        {selected && weight !== 1.0 && <span className="ml-1 text-xs opacity-60">x{weight}</span>}
      </Badge>
      {selected && (
        <div className="absolute top-full left-0 mt-1 hidden group-hover:flex bg-zinc-800 p-2 rounded shadow-lg z-10">
          <Slider min={0.1} max={2.0} step={0.1} value={[weight]} onValueChange={([w]) => onWeightChange(w)} className="w-24" />
        </div>
      )}
    </div>
  )
}