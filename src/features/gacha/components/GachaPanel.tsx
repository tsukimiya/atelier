import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Lock, Unlock, Shuffle, Sparkles, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { Toggle } from '@/shared/ui/components/toggle'
import { Button } from '@/shared/ui/components/button'
import { cn } from '@/shared/lib/cn'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/components/card'
import { Badge } from '@/shared/ui/components/badge'
import { Checkbox } from '@/shared/ui/components/checkbox'
import { useLockStore } from '../store/lockStore'
import { useGachaStore } from '../store/gachaStore'
import { dynBlock } from '../lib/dynamicPrompts'
import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { useGacha } from '../hooks/useGacha'

const categoryLabels: Record<string, string> = {
  tops: 'Tops',
  inners: 'Inners',
  outers: 'Outers',
  bottoms: 'Bottoms',
  socks: 'Socks',
  shoes: 'Shoes',
  acc: 'Accessories',
  bra: 'Bra',
  pants: 'Pants',
  hairstyles: 'Hairstyles',
  hair_lengths: 'Hair Lengths',
  hair_colors: 'Hair Colors',
  eye_colors: 'Eye Colors',
  eye_shapes: 'Eye Shapes',
  skin_tones: 'Skin Tones',
  expressions: 'Expressions',
  eye_gazes: 'Eye Gazes',
  standing: 'Standing',
  upper: 'Upper',
  hand: 'Hand',
  sitting: 'Sitting',
  lying: 'Lying',
  hold: 'Hold',
  action: 'Action',
  contact: 'Contact',
  cloth: 'Cloth',
  position: 'Position',
  mood: 'Mood',
  angles: 'Angles',
  compositions: 'Compositions',
  shots: 'Shots',
  lighting: 'Lighting',
  backgrounds: 'Backgrounds',
}

export function GachaPanel() {
  const { t } = useTranslation()
  const { lockOutfit, lockAppearance, lockShot, toggleLockOutfit, toggleLockAppearance, toggleLockShot } = useLockStore()
  const { randomizeCharacter, randomizeAll, randomizeForce, lastResult } = useGacha()
  const { selectedForDynamic, toggleDynamicSelection, clearDynamicSelection } = useGachaStore()
  const [showPreview, setShowPreview] = useState(false)

  return (
    <div className="p-3 space-y-3">
      {/* Lock toggles */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-medium text-muted-foreground mr-1">{t('gacha.locks', 'Locks:')}</span>
        <Toggle
          pressed={lockOutfit}
          onPressedChange={toggleLockOutfit}
          variant="outline"
          size="sm"
          className={cn(lockOutfit && 'data-[state=on]:bg-destructive/20 data-[state=on]:text-destructive')}
          aria-label={t('gacha.toggleOutfitLock', 'Toggle outfit lock')}
        >
          {lockOutfit ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          {t('gacha.lockOutfit')}
        </Toggle>
        <Toggle
          pressed={lockAppearance}
          onPressedChange={toggleLockAppearance}
          variant="outline"
          size="sm"
          className={cn(lockAppearance && 'data-[state=on]:bg-destructive/20 data-[state=on]:text-destructive')}
          aria-label={t('gacha.toggleAppearanceLock', 'Toggle character lock')}
        >
          {lockAppearance ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          {t('gacha.lockAppearance')}
        </Toggle>
        <Toggle
          pressed={lockShot}
          onPressedChange={toggleLockShot}
          variant="outline"
          size="sm"
          className={cn(lockShot && 'data-[state=on]:bg-destructive/20 data-[state=on]:text-destructive')}
          aria-label={t('gacha.toggleShotLock', 'Toggle composition lock')}
        >
          {lockShot ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
          {t('gacha.lockShot')}
        </Toggle>
      </div>

      {/* Gacha buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <Button variant="outline" size="sm" onClick={randomizeCharacter} className="gap-1.5">
          <Shuffle className="size-3.5" />
          {t('gacha.character')}
        </Button>
        <Button variant="default" size="sm" onClick={randomizeAll} className="gap-1.5">
          <Sparkles className="size-3.5" />
          {t('gacha.shuffleAll')}
        </Button>
        <Button variant="secondary" size="sm" onClick={randomizeForce} className="gap-1.5">
          <Zap className="size-3.5" />
          {t('gacha.forceShuffle')}
        </Button>
      </div>

      {/* Dynamic Prompts button */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={selectedForDynamic.length < 2}
          onClick={() => {
            const block = dynBlock(selectedForDynamic)
            if (block) {
              const currentPrompt = useSettingsStore.getState().fullPrompt
              const newPrompt = currentPrompt ? `${currentPrompt}, ${block}` : block
              useSettingsStore.getState().updateSettings({ fullPrompt: newPrompt })
              clearDynamicSelection()
            }
          }}
          className="gap-1.5"
        >
          {t('gacha.dynamicPrompts.apply')}
        </Button>
        {selectedForDynamic.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {selectedForDynamic.length} selected
          </span>
        )}
      </div>

      {/* Result preview */}
      {lastResult && (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="p-3 pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium flex items-center gap-2">
                {t('gacha.lastResult', 'Last Gacha:')}
                <Badge variant="outline" className="text-xs">
                  {lastResult.type === 'character' && t('gacha.typeCharacter', 'Character')}
                  {lastResult.type === 'all' && t('gacha.typeShuffleAll', 'All')}
                  {lastResult.type === 'force' && t('gacha.typeForceShuffle', 'Force')}
                </Badge>
              </CardTitle>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowPreview(!showPreview)}
                className="size-6"
                aria-label={showPreview ? t('gacha.collapsePreview', 'Collapse preview') : t('gacha.expandPreview', 'Expand preview')}
              >
                {showPreview ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-2">
            {!showPreview ? (
              <p className="text-xs text-muted-foreground">
                {t('gacha.categoriesChanged', { count: Object.keys(lastResult.changes).length, defaultValue: '{{count}} categories changed' })}
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-auto">
                {Object.entries(lastResult.changes).map(([cat, change]) => (
                  <div key={cat} className="text-xs">
                    <span className="font-medium text-zinc-300">{categoryLabels[cat] ?? cat}</span>
                    <div className="mt-0.5 space-y-0.5">
                      {change.before.length > 0 && (
                        <p className="text-zinc-500 line-through">
                          {change.before.join(', ')}
                        </p>
                      )}
                      {change.after.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {change.after.map((tag) => (
                            <label key={tag} className="flex items-center gap-1 text-xs cursor-pointer">
                              <Checkbox
                                checked={selectedForDynamic.includes(tag)}
                                onCheckedChange={() => toggleDynamicSelection(tag)}
                                className="size-3"
                              />
                              <span className="text-emerald-400">{tag}</span>
                            </label>
                          ))}
                        </div>
                      )}
                      {change.before.length === 0 && change.after.length === 0 && (
                        <p className="text-zinc-600">{t('gacha.cleared', 'cleared')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
