import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/components/button'
import { useSettingsStore } from '../store/settingsStore'
import { buildTxt2ImgPayload } from '../utils/buildPayload'
import { useGeneration } from '../hooks/useGeneration'
import { useHistoryStore } from '@/features/gallery/store/historyStore'

export interface GenerateButtonProps {
  fullPrompt?: string
  negativePrompt?: string
  onGenerationStart?: () => void
  onGenerationEnd?: () => void
  onImageGenerated?: (imageBase64: string, seed: number) => void
}

export function GenerateButton({
  fullPrompt = '',
  negativePrompt = '',
  onGenerationStart,
  onGenerationEnd,
  onImageGenerated,
}: GenerateButtonProps) {
  const { t } = useTranslation()
  const settings = useSettingsStore()
  const { mutate, isPending, progress, isConnected, interrupt } = useGeneration()
  const addEntry = useHistoryStore((s) => s.addEntry)

  const handleGenerate = () => {
    const payload = buildTxt2ImgPayload(fullPrompt, negativePrompt, settings)
    onGenerationStart?.()
    mutate(payload, {
      onSuccess: (response) => {
        const imageBase64 = response.images[0]
        if (!imageBase64) return

        // info フィールドは JSON 文字列で、実際に使用された seed が含まれる
        let actualSeed = payload.seed
        try {
          const info = JSON.parse(response.info)
          if (typeof info.seed === 'number') actualSeed = info.seed
        } catch {
          // info のパースに失敗した場合は payload の seed をそのまま使用
        }

        addEntry({
          prompt: payload.prompt,
          negativePrompt: payload.negative_prompt,
          sampler: payload.sampler_name,
          steps: payload.steps,
          cfg: payload.cfg_scale,
          seed: actualSeed,
          width: payload.width,
          height: payload.height,
          imageBase64,
        })

        onImageGenerated?.(imageBase64, actualSeed)
      },
      onSettled: () => {
        onGenerationEnd?.()
      },
    })
  }

  const handleInterrupt = () => {
    interrupt.mutate()
  }

  const progressPercent = progress.data ? Math.round(progress.data.progress * 100) : 0
  const samplingStep = progress.data?.state.sampling_step ?? 0
  const samplingSteps = progress.data?.state.sampling_steps ?? 0

  return (
    <div className="relative flex flex-col gap-2">
      <div className="flex gap-2">
        <Button onClick={handleGenerate} disabled={!isConnected || isPending}>
          {t('generation.generate')}
        </Button>
        {isPending && (
          <Button variant="destructive" onClick={handleInterrupt}>
            {t('generation.interrupt')}
          </Button>
        )}
      </div>

      {isPending && progress.data && (
        <div className="flex flex-col gap-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full animate-pulse bg-gradient-to-r from-primary to-primary/50 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {t('generation.stepProgress', { defaultValue: 'Step {{current}}/{{total}}', current: samplingStep, total: samplingSteps })}
          </span>
        </div>
      )}
    </div>
  )
}
