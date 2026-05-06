import type { RatingCategory } from '../model/types'

interface Props {
  category: RatingCategory
  selectedTags: Set<string>
  onTagToggle: (tagId: string) => void
}

export function TagCategoryPanel({ category, selectedTags, onTagToggle }: Props) {
  return (
    <details className="mb-3 rounded-lg border bg-card" open>
      <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">
        {category.name}
      </summary>
      <div className="flex flex-wrap gap-1.5 px-3 pb-3">
        {category.tags.map((tag) => {
          const isSelected = selectedTags.has(tag.id)
          return (
            <button
              key={tag.id}
              onClick={() => onTagToggle(tag.id)}
              className={`rounded-full px-2.5 py-1 text-xs transition ${
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted-foreground/20'
              }`}
            >
              {tag.label}
              <span className="ml-1 text-[10px] opacity-60">
                ×{tag.weight.toFixed(1)}
              </span>
            </button>
          )
        })}
      </div>
    </details>
  )
}
