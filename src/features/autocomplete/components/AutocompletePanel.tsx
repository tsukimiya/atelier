import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Star, Search } from 'lucide-react'
import { Input } from '@/shared/ui/components/input'
import { Badge } from '@/shared/ui/components/badge'
import { Button } from '@/shared/ui/components/button'
import { cn } from '@/shared/lib/cn'
import { useAutocomplete, type Category } from '../hooks/useAutocomplete'
import { useFavoritesStore } from '../store/favoritesStore'

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'general', label: 'General' },
  { key: 'character', label: 'Character' },
  { key: 'copyright', label: 'Copyright' },
  { key: 'meta', label: 'Meta' },
  { key: 'artist', label: 'Artist' },
]

const SECTIONS: { key: string; label: string }[] = [
  { key: 'quality', label: 'Quality' },
  { key: 'character', label: 'Char' },
  { key: 'outfit', label: 'Outfit' },
  { key: 'environment', label: 'BG' },
  { key: 'pose', label: 'Pose' },
]

export interface AutocompletePanelProps {
  onInsertTag: (section: string, tag: string) => void
}

export function AutocompletePanel({ onInsertTag }: AutocompletePanelProps) {
  const { t } = useTranslation()
  const { query, setQuery, category, setCategory, results } = useAutocomplete()
  const { addFavorite, removeFavorite, isFavorite } = useFavoritesStore()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleFocus = () => setIsOpen(true)

  const toggleFavorite = useCallback(
    (tag: string) => {
      if (isFavorite(tag)) {
        removeFavorite(tag)
      } else {
        addFavorite(tag)
      }
    },
    [isFavorite, addFavorite, removeFavorite],
  )

  const handleInsert = useCallback(
    (section: string, tag: string) => {
      onInsertTag(section, tag)
      setQuery('')
      setIsOpen(false)
    },
    [onInsertTag, setQuery],
  )

  const showDropdown = isOpen && query.length >= 2

  return (
    <div className="relative w-[300px]" ref={containerRef}>
      <div className="relative">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3.5 text-zinc-500" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          placeholder={t('autocomplete.searchPlaceholder', 'Search Danbooru tags...')}
          className="h-8 pl-7 pr-2 text-xs bg-zinc-900 border-zinc-700"
        />
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-zinc-700 bg-zinc-900 shadow-lg overflow-hidden">
          {/* Category filter */}
          <div className="flex gap-1 p-2 border-b border-zinc-800 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat.key}
                size="xs"
                variant={category === cat.key ? 'default' : 'ghost'}
                onClick={() => setCategory(cat.key)}
                className="text-[10px] shrink-0"
              >
                {t(`autocomplete.category.${cat.key}`, { defaultValue: cat.label })}
              </Button>
            ))}
          </div>

          {/* Results list */}
          <div className="max-h-[300px] overflow-y-auto">
            {results.map((tag) => (
              <div
                key={tag.tag}
                className="flex items-center gap-2 px-2 py-1.5 hover:bg-zinc-800 border-b border-zinc-800/50 last:border-0"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-zinc-200 truncate">
                      {tag.tag}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[9px] px-1 py-0 h-4 border-zinc-600 text-zinc-400 shrink-0"
                    >
                      {tag.category}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                    <span className="truncate">{tag.ja}</span>
                    <span className="tabular-nums shrink-0">
                      {tag.count.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Favorite toggle */}
                <Button
                  size="icon-xs"
                  variant="ghost"
                  onClick={() => toggleFavorite(tag.tag)}
                  className={cn(
                    'shrink-0',
                    isFavorite(tag.tag)
                      ? 'text-yellow-400'
                      : 'text-zinc-600',
                  )}
                >
                  <Star
                    className={cn(
                      'size-3',
                      isFavorite(tag.tag) && 'fill-current',
                    )}
                  />
                </Button>

                {/* Route buttons */}
                <div className="flex gap-0.5 shrink-0">
                  {SECTIONS.map((sec) => (
                    <Button
                      key={sec.key}
                      size="xs"
                      variant="ghost"
                      onClick={() => handleInsert(sec.key, tag.tag)}
                      className="h-6 px-1 text-[9px] text-zinc-400 hover:text-zinc-200"
                      title={t('autocomplete.addToSection', { section: sec.label, defaultValue: 'Add to {{section}}' })}
                    >
                      {t(`autocomplete.section.${sec.key}`, { defaultValue: sec.label })}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showDropdown && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-zinc-700 bg-zinc-900 shadow-lg p-3 text-xs text-zinc-500 text-center">
          {t('autocomplete.noTagsFound', 'No tags found')}
        </div>
      )}
    </div>
  )
}
