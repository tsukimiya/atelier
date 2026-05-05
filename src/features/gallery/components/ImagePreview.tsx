import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/ui/components/dialog'
import { Button } from '@/shared/ui/components/button'
import { Download, Expand } from 'lucide-react'

interface ImagePreviewProps {
  imageBase64: string | null
  onDownload: () => void
  isGenerating: boolean
  seed?: number
}

export function ImagePreview({ imageBase64, onDownload, isGenerating, seed }: ImagePreviewProps) {
  const { t } = useTranslation()
  const [isExpanded, setIsExpanded] = useState(false)

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-zinc-700 rounded-lg bg-zinc-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-100 mb-4"></div>
        <p className="text-sm text-zinc-400">{t('generation.generating', 'Generating image...')}</p>
      </div>
    )
  }

  if (!imageBase64) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-zinc-700 rounded-lg bg-zinc-900">
        <p className="text-sm text-zinc-500">{t('generation.noPreview', 'Generate an image to see preview')}</p>
      </div>
    )
  }

  const imageUrl = `data:image/png;base64,${imageBase64}`

  return (
    <div className="flex flex-col gap-4">
      <div className="relative group">
        <Dialog open={isExpanded} onOpenChange={setIsExpanded}>
          <DialogTrigger asChild>
            <div className="relative cursor-pointer overflow-hidden rounded-lg border border-zinc-700 bg-zinc-900">
              <img
                src={imageUrl}
                alt={t('gallery.generatedImageAlt', 'Generated image')}
                className="w-full h-auto object-contain"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Expand className="h-8 w-8 text-white" />
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <img
              src={imageUrl}
              alt={t('gallery.generatedImageFullAlt', 'Generated image full size')}
              className="w-full h-auto object-contain"
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-zinc-400">
          {seed !== undefined && <span>{t('generation.seedValue', { defaultValue: 'Seed: {{seed}}', seed })}</span>}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onDownload}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          {t('common.download', 'Download')}
        </Button>
      </div>
    </div>
  )
}