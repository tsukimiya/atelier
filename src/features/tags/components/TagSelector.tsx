import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/components/tabs'
import { Input } from '@/shared/ui/components/input'
import { Toggle } from '@/shared/ui/components/toggle'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Badge } from '@/shared/ui/components/badge'
import { Button } from '@/shared/ui/components/button'
import { Filter, Trash2 } from 'lucide-react'
import { useTagSelection } from '../hooks/useTagSelection'
import { TagChip } from './TagChip'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { getMergedCommonTags } from '@/features/genre-manager/lib/mergeGenreData'
import type { GenreData, OutfitCategories, TagItem } from '@/shared/types/tags'
import staticCommonData from '@/data/common/character.json'
import characterCountData from '@/data/common/character-count.json'
import lightingData from '@/data/common/lighting.json'
import backgroundsData from '@/data/common/backgrounds.json'
import compositionsData from '@/data/common/compositions.json'

export function TagSelector() {
  const {
    selectedGenre,
    selectedTags,
    tagWeights,
    toggleTag,
    setTagWeight,
    searchFilter,
    setSearchFilter,
    showSelectedOnly,
    setShowSelectedOnly,
    clearAll,
  } = useTagSelection()

  const { t } = useTranslation()

  const categoryLabels: Record<string, string> = {
    tops: t('category.tops', { defaultValue: 'Tops' }),
    inners: t('category.inners', { defaultValue: 'Inners' }),
    outers: t('category.outers', { defaultValue: 'Outers' }),
    bottoms: t('category.bottoms', { defaultValue: 'Bottoms' }),
    socks: t('category.socks', { defaultValue: 'Socks' }),
    shoes: t('category.shoes', { defaultValue: 'Shoes' }),
    acc: t('category.acc', { defaultValue: 'Accessories' }),
  }

  const characterCategories = [
    { key: 'hairstyles', label: t('category.hairstyles', { defaultValue: 'Hairstyles' }) },
    { key: 'hair_colors', label: t('category.hairColors', { defaultValue: 'Hair Colors' }) },
    { key: 'eye_colors', label: t('category.eyeColors', { defaultValue: 'Eye Colors' }) },
    { key: 'eye_shapes', label: t('category.eyeShapes', { defaultValue: 'Eye Shapes' }) },
    { key: 'skin_tones', label: t('category.skinTones', { defaultValue: 'Skin Tones' }) },
    { key: 'expressions', label: t('category.expressions', { defaultValue: 'Expressions' }) },
    { key: 'eye_gazes', label: t('category.eyeGazes', { defaultValue: 'Eye Gazes' }) },
  ]

  const cameraCategories = [
    { key: 'character_count', label: t('category.characterCount', { defaultValue: '人数' }) },
    { key: 'angles', label: t('category.angles', { defaultValue: 'Angles' }) },
    { key: 'compositions', label: t('category.compositions', { defaultValue: 'Compositions' }) },
    { key: 'shots', label: t('category.shots', { defaultValue: 'Shots' }) },
    { key: 'natural', label: t('category.natural', { defaultValue: 'Natural Light' }) },
    { key: 'studio', label: t('category.studio', { defaultValue: 'Studio' }) },
    { key: 'effect', label: t('category.effect', { defaultValue: 'Effect' }) },
    { key: 'color', label: t('category.color', { defaultValue: 'Color' }) },
    { key: 'fantasy', label: t('category.fantasy', { defaultValue: 'Fantasy' }) },
    { key: 'shadow', label: t('category.shadow', { defaultValue: 'Shadow' }) },
    { key: 'simple', label: t('category.simple', { defaultValue: 'Simple BG' }) },
    { key: 'cute', label: t('category.cute', { defaultValue: 'Cute BG' }) },
    { key: 'school', label: t('category.school', { defaultValue: 'School' }) },
    { key: 'city', label: t('category.city', { defaultValue: 'City' }) },
    { key: 'indoor', label: t('category.indoor', { defaultValue: 'Indoor' }) },
    { key: 'nature', label: t('category.nature', { defaultValue: 'Nature' }) },
    { key: 'stage', label: t('category.stage', { defaultValue: 'Stage' }) },
    { key: 'fantasy_bg', label: t('category.fantasyBg', { defaultValue: 'Fantasy BG' }) },
    { key: 'contact', label: t('category.contact', { defaultValue: 'Contact' }) },
    { key: 'mood', label: t('category.mood', { defaultValue: 'Mood' }) },
  ]

  const [genreData, setGenreData] = useState<GenreData | null>(null)
  const [activeTab, setActiveTab] = useState('tops')

  const customCommonTags = useGenreManagerStore(s => s.customCommonTags)
  const deletedCommonCategories = useGenreManagerStore(s => s.deletedCommonCategories)

  // Load genre data when selectedGenre changes
  useEffect(() => {
    if (!selectedGenre) {
      return
    }

    const loadGenreData = async () => {
      try {
        const module = await import(`@/data/genres/${selectedGenre}.json`)
        setGenreData(module.default)
      } catch (error) {
        console.error(`Failed to load genre data for ${selectedGenre}:`, error)
        setGenreData(null)
      }
    }

    loadGenreData()
  }, [selectedGenre])

  const allStaticData = useMemo(() => ({
    ...staticCommonData as Record<string, TagItem[]>,
    ...characterCountData as Record<string, TagItem[]>,
    ...lightingData as Record<string, TagItem[]>,
    ...backgroundsData as Record<string, TagItem[]>,
    ...compositionsData as Record<string, TagItem[]>,
  }), [])

  const commonData = useMemo(() =>
    Object.keys(allStaticData).length > 0
      ? getMergedCommonTags(allStaticData, customCommonTags, deletedCommonCategories)
      : {} as Record<string, TagItem[]>,
    [allStaticData, customCommonTags, deletedCommonCategories]
  )

  // Filter tags based on search and showSelectedOnly
  // 選択中のタグ総数（全カテゴリ合計）
  const totalSelectedCount = useMemo(
    () => Object.values(selectedTags).reduce((sum, tags) => sum + tags.length, 0),
    [selectedTags],
  )

  const filterTags = (tags: TagItem[], category: string) => {
    let filtered = tags

    // Apply search filter
    if (searchFilter) {
      const searchLower = searchFilter.toLowerCase()
      filtered = filtered.filter(tag => tag.t.toLowerCase().includes(searchLower))
    }

    // Apply showSelectedOnly filter
    if (showSelectedOnly) {
      const selectedInCategory = selectedTags[category] || []
      filtered = filtered.filter(tag => selectedInCategory.includes(tag.t))
    }

    return filtered
  }

  // Get selected count for a category
  const getSelectedCount = (category: string) => {
    return selectedTags[category]?.length || 0
  }

  if (!selectedGenre) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <p className="text-sm text-zinc-500">{t('app.selectGenre')}</p>
      </div>
    )
  }

  const outfitCategories = genreData?.tags || ({} as OutfitCategories)

  return (
    <div className="h-full flex flex-col">
      {/* Top bar: search input + show-selected toggle */}
      <div className="p-3 border-b">
        <div className="flex items-center gap-2">
          <Input
            placeholder={t('tag.searchTags', { defaultValue: 'Search tags…' })}
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="flex-1"
          />
          <Toggle
            pressed={showSelectedOnly}
            onPressedChange={setShowSelectedOnly}
            variant="outline"
            size="sm"
            aria-label={t('tag.showSelectedOnly', { defaultValue: 'Show selected tags only' })}
            className={`gap-1.5 shrink-0 ${
              showSelectedOnly
                ? 'border-primary bg-primary/15 text-primary hover:bg-primary/20'
                : ''
            }`}
          >
            <Filter className="size-3.5" />
            <span>{t('tag.showSelectedOnly', { defaultValue: 'Selected only' })}</span>
            {totalSelectedCount > 0 && (
              <Badge
                variant={showSelectedOnly ? 'default' : 'secondary'}
                className="ml-0.5 h-4 min-w-4 px-1 text-xs"
              >
                {totalSelectedCount}
              </Badge>
            )}
          </Toggle>
          {totalSelectedCount > 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
              onClick={clearAll}
              aria-label={t('tag.clearAll', { defaultValue: 'Clear all selected tags' })}
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Category tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="px-3 pt-2">
          <ScrollArea className="w-full">
            <TabsList className="h-auto flex-wrap gap-1 bg-transparent p-0">
              {/* Outfit categories */}
              {Object.keys(categoryLabels).map((category) => {
                const count = getSelectedCount(category)
                return (
                  <TabsTrigger
                    key={category}
                    value={category}
                    className="relative px-3 py-1.5 text-sm"
                  >
                    {categoryLabels[category]}
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-4 min-w-4 px-1 text-xs"
                      >
                        {count}
                      </Badge>
                    )}
                  </TabsTrigger>
                )
              })}
              
              {/* Character categories */}
              {characterCategories.map(({ key, label }) => {
                const count = getSelectedCount(key)
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="relative px-3 py-1.5 text-sm"
                  >
                    {label}
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-4 min-w-4 px-1 text-xs"
                      >
                        {count}
                      </Badge>
                    )}
                  </TabsTrigger>
                )
              })}

              {/* Camera & Environment categories */}
              {cameraCategories.map(({ key, label }) => {
                const count = getSelectedCount(key)
                return (
                  <TabsTrigger
                    key={key}
                    value={key}
                    className="relative px-3 py-1.5 text-sm"
                  >
                    {label}
                    {count > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-4 min-w-4 px-1 text-xs"
                      >
                        {count}
                      </Badge>
                    )}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </ScrollArea>
        </div>

        {/* Tag grid */}
        <div className="flex-1 overflow-auto p-3">
          {/* Outfit category tabs */}
          {Object.keys(categoryLabels).map((category) => (
            <TabsContent key={category} value={category} className="mt-0">
              <div className="flex flex-wrap gap-2">
                {filterTags((outfitCategories as unknown as Record<string, TagItem[]>)[category] || [], category).map((tag) => (
                  <TagChip
                    key={tag.t}
                    tag={tag}
                    selected={selectedTags[category]?.includes(tag.t) || false}
                    weight={tagWeights[`${category}:${tag.t}`] || 1.0}
                    onToggle={() => toggleTag(category, tag.t)}
                    onWeightChange={(w) => setTagWeight(category, tag.t, w)}
                  />
                ))}
              </div>
            </TabsContent>
          ))}

          {/* Character category tabs */}
          {characterCategories.map(({ key }) => (
            <TabsContent key={key} value={key} className="mt-0">
              <div className="flex flex-wrap gap-2">
                {filterTags(commonData[key] || [], key).map((tag) => (
                  <TagChip
                    key={tag.t}
                    tag={tag}
                    selected={selectedTags[key]?.includes(tag.t) || false}
                    weight={tagWeights[`${key}:${tag.t}`] || 1.0}
                    onToggle={() => toggleTag(key, tag.t)}
                    onWeightChange={(w) => setTagWeight(key, tag.t, w)}
                  />
                ))}
              </div>
            </TabsContent>
          ))}

          {/* Camera & Environment category tabs */}
          {cameraCategories.map(({ key }) => (
            <TabsContent key={key} value={key} className="mt-0">
              <div className="flex flex-wrap gap-2">
                {filterTags(commonData[key] || [], key).map((tag) => (
                  <TagChip
                    key={tag.t}
                    tag={tag}
                    selected={selectedTags[key]?.includes(tag.t) || false}
                    weight={tagWeights[`${key}:${tag.t}`] || 1.0}
                    onToggle={() => toggleTag(key, tag.t)}
                    onWeightChange={(w) => setTagWeight(key, tag.t, w)}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  )
}