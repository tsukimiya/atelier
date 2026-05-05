import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/shared/ui/collapsible'
import { Slider } from '@/shared/ui/components/slider'
import { Button } from '@/shared/ui/components/button'
import { Label } from '@/shared/ui/label'
import { cn } from '@/shared/lib/cn'
import { useFineTuneStore } from '../store/fineTuneStore'

interface SliderConfig {
  key: string
  label: string
  left: string
  right: string
}

const SLIDERS: SliderConfig[] = [
  { key: 'luxury', label: 'ラグジュアリー', left: 'シンプル', right: 'ラグジュアリー' },
  { key: 'exposure', label: '露出度', left: '控えめ', right: '露出高' },
  { key: 'sexy', label: 'セクシー', left: 'イノセント', right: 'セクシー' },
  { key: 'age', label: '年齢', left: '若い', right: '大人' },
  { key: 'breast', label: '胸', left: '控えめ', right: '豊満' },
  { key: 'body', label: '体型', left: 'スレンダー', right: 'グラマラス' },
  { key: 'detail', label: 'ディテール', left: 'シンプル', right: '緻密' },
  { key: 'soft', label: 'ソフト', left: 'シャープ', right: 'ソフト' },
  { key: 'contrast', label: 'コントラスト', left: '弱', right: '強' },
  { key: 'color', label: '色彩', left: '落ち着き', right: '鮮やか' },
  { key: 'motion', label: '動き', left: '静的', right: '動的' },
  { key: 'fabric', label: '布地', left: 'プレーン', right: '凝った' },
  { key: 'accessory', label: 'アクセサリー', left: 'ミニマル', right: '華やか' },
  { key: 'hairVolume', label: '髪ボリューム', left: 'ストレート', right: 'ボリューム' },
  { key: 'eyes', label: '目', left: '控えめ', right: 'キラキラ' },
  { key: 'shadow', label: '影', left: 'フラット', right: 'ドラマチック' },
]

export function FineTunePanel() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const store = useFineTuneStore()

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger asChild>
        <Button
          variant="outline"
          className="flex w-full items-center justify-between px-4 py-2"
        >
          <span className="font-semibold">{t('finetune.title')}</span>
          <ChevronDown
            className={cn(
              'size-4 transition-transform duration-200',
              open && 'rotate-180',
            )}
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3 space-y-4 rounded-md border bg-card p-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          {SLIDERS.map(({ key, label, left, right }) => {
            const value = store[key as keyof typeof store] as number
            return (
              <div key={key} className="flex flex-col gap-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  {t(`finetune.slider.${key}.label`, { defaultValue: label })}
                </Label>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'w-16 text-right text-xs',
                      value < 0 ? 'font-semibold text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {t(`finetune.slider.${key}.left`, { defaultValue: left })}
                  </span>
                  <Slider
                    value={[value]}
                    min={-1}
                    max={1}
                    step={0.1}
                    onValueChange={([v]) => store.setValue(key, v)}
                    className="flex-1"
                  />
                  <span
                    className={cn(
                      'w-16 text-xs',
                      value > 0 ? 'font-semibold text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {t(`finetune.slider.${key}.right`, { defaultValue: right })}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex justify-end border-t pt-3">
          <Button variant="ghost" size="sm" onClick={store.resetAll}>
            {t('finetune.reset', 'リセット')}
          </Button>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
