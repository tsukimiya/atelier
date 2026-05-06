import { useCallback, useMemo, useState } from 'react'
import { Loader2, AlertCircle, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLoRAs } from '@/features/connection/api/hooks'
import { cn } from '@/shared/lib/cn'
import { Input } from '@/shared/ui/components/input'
import { useLoraStore } from '@/features/models/store/loraStore'
import { Button } from '@/shared/ui/components/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/components/card'
import { ScrollArea } from '@/shared/ui/components/scroll-area'
import { Slider } from '@/shared/ui/components/slider'

export function LoraBrowser() {
  const { t } = useTranslation()
  const loras = useLoRAs()
  const {
    activeLoras,
    addLora,
    removeLora,
    updateLoraWeight,
  } = useLoraStore()

  const [searchQuery, setSearchQuery] = useState('')

  const handleToggleLora = useCallback(
    (name: string) => {
      if (activeLoras[name] !== undefined) {
        removeLora(name)
      } else {
        addLora(name)
      }
    },
    [activeLoras, addLora, removeLora],
  )

  if (loras.isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t('models.loraLoading', 'Loading LoRAs…')}
      </div>
    )
  }

  if (loras.isError) {
    return (
      <div className="flex items-center gap-2 px-3 py-4 text-sm text-destructive">
        <AlertCircle className="size-4" />
        <span>{t('models.loraLoadError', 'Failed to load LoRAs')}</span>
        <Button variant="ghost" size="xs" onClick={() => loras.refetch()}>
          {t('common.retry', 'Retry')}
        </Button>
      </div>
    )
  }

  const loraList = loras.data ?? []

  const filteredLoras = useMemo(() => {
    if (!searchQuery.trim()) return loraList
    const q = searchQuery.toLowerCase()
    return loraList.filter((l) => {
      const name = l.name.toLowerCase()
      const alias = (l.alias || '').toLowerCase()
      return name.includes(q) || alias.includes(q)
    })
  }, [loraList, searchQuery])

  if (loraList.length === 0) {
    return (
      <div className="px-3 py-4 text-sm text-muted-foreground">
        {t('models.noLoras', 'No LoRAs available')}
      </div>
    )
  }

  return (
    <>
      <Input
        type="text"
        placeholder={t('models.loraSearchPlaceholder')}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mb-3"
      />
      <ScrollArea className="h-[400px]">
        {filteredLoras.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">
            {t('models.loraNoSearchResults')}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-1 sm:grid-cols-2">
            {filteredLoras.map((lora) => {
              const isActive = activeLoras[lora.name] !== undefined
              const currentWeight = activeLoras[lora.name] ?? 1.0

              return (
                <Card
                  key={lora.name}
                  className={cn(isActive && 'border-primary/50')}
                >
                  <CardHeader className="p-3 pb-0">
                    <CardTitle className="text-sm leading-tight truncate">
                      {lora.alias || lora.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-2">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs text-muted-foreground">
                          {t('models.weightValue', { defaultValue: 'Weight: {{weight}}', weight: currentWeight.toFixed(1) })}
                        </span>
                        <Button
                          variant={isActive ? 'destructive' : 'default'}
                          size="xs"
                          onClick={() => handleToggleLora(lora.name)}
                        >
                          {isActive ? (
                            <Trash2 className="size-3" data-icon="inline-start" />
                          ) : (
                            <Plus className="size-3" data-icon="inline-start" />
                          )}
                          {isActive ? t('common.remove', 'Remove') : t('common.add', 'Add')}
                        </Button>
                      </div>

                      {isActive && (
                        <Slider
                          value={[currentWeight]}
                          min={0}
                          max={2}
                          step={0.1}
                          onValueChange={([val]) =>
                            updateLoraWeight(lora.name, val ?? currentWeight)
                          }
                          aria-label={t('models.weightFor', { defaultValue: 'Weight for {{name}}', name: lora.name })}
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </ScrollArea>
    </>
  )
}
