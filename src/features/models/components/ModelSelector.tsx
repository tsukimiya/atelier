import { useCallback } from 'react'
import { useModelStore } from '@/features/models/store/modelStore'
import { RefreshCw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '@/features/connection/store/connectionStore'
import { useModels, useSDApi } from '@/features/connection/api/hooks'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/components/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/components/select'

export function ModelSelector({ className }: { className?: string }) {
  const { t } = useTranslation()
  const isConnected = useConnectionStore((s) => s.isConnected)
  const models = useModels()
  const client = useSDApi()
  const qc = useQueryClient()
  const { selectedModel, setSelectedModel } = useModelStore()

  const applyModel = useMutation({
    mutationFn: (modelName: string) =>
      client.setOptions({ sd_model_checkpoint: modelName }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sd-models'] })
      qc.invalidateQueries({ queryKey: ['sd-options'] })
    },
  })

  const handleApply = useCallback(() => {
    if (selectedModel) {
      applyModel.mutate(selectedModel)
    }
  }, [selectedModel, applyModel])

  const handleRefresh = useCallback(() => {
    models.refetch()
  }, [models])

  if (!isConnected) {
    return null
  }

  if (models.isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t('models.loading', 'Loading models…')}
      </div>
    )
  }

  if (models.isError) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 text-sm text-destructive">
        <AlertCircle className="size-4" />
        <span>{t('models.loadError', 'Failed to load models')}</span>
        <Button variant="ghost" size="xs" onClick={handleRefresh}>
          <RefreshCw className="size-3" />
          {t('common.retry', 'Retry')}
        </Button>
      </div>
    )
  }

  const modelList = models.data ?? []

  if (modelList.length === 0) {
    return (
      <div className="px-3 py-2 text-sm text-muted-foreground">
        {t('models.noModels', 'No models available')}
      </div>
    )
  }

  const currentModelName =
    applyModel.isSuccess && applyModel.variables
      ? applyModel.variables
      : modelList[0].model_name

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <Select value={selectedModel} onValueChange={setSelectedModel}>
          <SelectTrigger className="w-[260px]">
            <SelectValue placeholder={t('models.selectPlaceholder', 'Select a model…')} />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{t('models.title', 'Models')}</SelectLabel>
              {modelList.map((m) => (
                <SelectItem key={m.model_name} value={m.model_name}>
                  {m.title}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon-xs"
          onClick={handleRefresh}
          disabled={models.isFetching}
          aria-label={t('models.refreshLabel', 'Refresh models')}
        >
          <RefreshCw
            className={cn(models.isFetching && 'animate-spin')}
            data-icon="inline-start"
          />
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CheckCircle2 className="size-3 text-green-500" />
          <span className="max-w-[200px] truncate">{currentModelName}</span>
        </div>

        <Button
          size="xs"
          onClick={handleApply}
          disabled={!selectedModel || applyModel.isPending}
        >
          {applyModel.isPending && (
            <Loader2 className="size-3 animate-spin" data-icon="inline-start" />
          )}
          {t('models.apply')}
        </Button>
      </div>

      {applyModel.isError && (
        <p className="text-xs text-destructive">
          {t('models.applyError', 'Failed to apply model:')}{' '}
          {applyModel.error instanceof Error
            ? applyModel.error.message
            : t('common.unknownError', 'Unknown error')}
        </p>
      )}
    </div>
  )
}
