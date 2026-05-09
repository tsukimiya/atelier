import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/components/tabs'
import { Input } from '@/shared/ui/components/input'
import { Toggle } from '@/shared/ui/components/toggle'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Badge } from '@/shared/ui/components/badge'
import { Button } from '@/shared/ui/components/button'
import { Filter, Trash2, Package } from 'lucide-react'
import { useTagSelection } from '../hooks/useTagSelection'
import { TagChip } from './TagChip'
import { useTagStore } from '@/features/tags/store/tagStore'
import { useGenreManagerStore } from '@/features/genre-manager/store/genreManagerStore'
import { usePluginStore } from '@/features/plugins/store/pluginStore'
import { getMergedCommonTags } from '@atelier/data'
import type { OutfitCategories, TagItem } from '@atelier/data'

interface TagSelectorProps {
  onOpenPlugins?: () => void
}

export function TagSelector({ onOpenPlugins }: TagSelectorProps) {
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
    { key: 'hair_colors', label: t('category.hair_colors', { defaultValue: 'Hair Colors' }) },
    { key: 'eye_colors', label: t('category.eye_colors', { defaultValue: 'Eye Colors' }) },
    { key: 'eye_shapes', label: t('category.eye_shapes', { defaultValue: 'Eye Shapes' }) },
    { key: 'skin_tones', label: t('category.skin_tones', { defaultValue: 'Skin Tones' }) },
    { key: 'expressions', label: t('category.expressions', { defaultValue: 'Expressions' }) },
    { key: 'eye_gazes', label: t('category.eye_gazes', { defaultValue: 'Eye Gazes' }) },
  ]

  const cameraCategories = [
    { key: 'character_count', label: t('category.character_count', { defaultValue: 'Character Count' }) },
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
    { key: 'fantasy_bg', label: t('category.fantasy_bg', { defaultValue: 'Fantasy BG' }) },
    { key: 'contact', label: t('category.contact', { defaultValue: 'Contact' }) },
    { key: 'mood', label: t('category.mood', { defaultValue: 'Mood' }) },
  ]

  const [activeTab, setActiveTab] = useState('tops')
  const mergedGenres = usePluginStore(s => s.mergedGenres)
  const ratingTagData = useTagStore(s => s.ratingTagData)
  const customCommonTags = useGenreManagerStore(s => s.customCommonTags)
  const deletedCommonCategories = useGenreManagerStore(s => s.deletedCommonCategories)
  const mergedCommonTags = usePluginStore(s => s.mergedCommonTags)
  const genreData = selectedGenre ? mergedGenres.find(g => g.id === selectedGenre) : null

  // レーティング仮想ジャンルの判定（例: "rating:行為"）
  const isRatingGenre = selectedGenre?.startsWith('rating:')
  const ratingCategory = isRatingGenre && ratingTagData
    ? ratingTagData.categories.find(c => c.name === selectedGenre!.slice(7))
    : null

  // 共通タグデータのマージ（hook は全て早期 return の前に配置すること）
  const commonData = useMemo(() =>
    getMergedCommonTags(mergedCommonTags, customCommonTags, deletedCommonCategories),
    [mergedCommonTags, customCommonTags, deletedCommonCategories]
  )

  // 選択中のタグ総数（全カテゴリ合計）
  const totalSelectedCount = useMemo(
    () => Object.values(selectedTags).reduce((sum, tags) => sum + tags.length, 0),
    [selectedTags],
  )

  // ジャンルが0件の場合はガイダンスを表示
  if (mergedGenres.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <Package className="w-12 h-12 text-zinc-600" />
        <h3 className="text-lg font-medium text-zinc-300">
          プロンプトデータがありません
        </h3>
        <p className="text-sm text-zinc-500 text-center max-w-md">
          プラグインをインストールして、ジャンルとタグデータを追加してください。
        </p>
        {onOpenPlugins && (
          <button
            onClick={onOpenPlugins}
            className="text-sm px-4 py-2 rounded-md bg-accent/20 text-accent-foreground hover:bg-accent/30 transition-colors"
          >
            プラグインを追加する
          </button>
        )}
        <a
          href="https://github.com/yourname/atelier-data/releases"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-zinc-500 hover:text-zinc-300"
        >
          公式プラグインをダウンロード
        </a>
      </div>
    )
  }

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

  // レーティング仮想ジャンルの場合：タグをフラット表示
  if (isRatingGenre && ratingCategory) {
    const categoryKey = ratingCategory.name
    const ratingTags: TagItem[] = ratingCategory.tags.map((rt) => ({
      t: rt.label,
      w: rt.weight,
    }))
    const filtered = filterTags(ratingTags, categoryKey)

    return (
      <div className="h-full flex flex-col">
        {/* 検索バー */}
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

        {/* タグ一覧（フラット表示） */}
        <div className="flex-1 overflow-auto p-3">
          <div className="flex flex-wrap gap-2">
            {filtered.map((tag) => (
              <TagChip
                key={tag.t}
                tag={tag}
                selected={selectedTags[categoryKey]?.includes(tag.t) || false}
                weight={tagWeights[`${categoryKey}:${tag.t}`] || tag.w || 1.0}
                onToggle={() => toggleTag(categoryKey, tag.t)}
                onWeightChange={(w) => setTagWeight(categoryKey, tag.t, w)}
              />
            ))}
            {filtered.length === 0 && (
              <p className="text-sm text-zinc-500">{t('tag.noMatches', { defaultValue: 'No matching tags' })}</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // レーティングジャンルだがデータがまだ読み込まれていない場合
  if (isRatingGenre && !ratingCategory) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <p className="text-sm text-zinc-500">Loading...</p>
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