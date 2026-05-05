import { useTranslation } from 'react-i18next'
import { SettingsForm } from './SettingsForm'
import { GenerateButton } from './GenerateButton'

interface SettingsPanelProps {
  onGenerationStart?: () => void
  onGenerationEnd?: () => void
  onImageGenerated?: (imageBase64: string, seed: number) => void
}

export function SettingsPanel({ onGenerationStart, onGenerationEnd, onImageGenerated }: SettingsPanelProps) {
  const { t } = useTranslation()
  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-sm font-semibold">{t('generation.title')}</h2>
      </div>
      <div className="flex-1 overflow-auto">
        <SettingsForm />
      </div>
      <div className="mt-4">
        <GenerateButton
          onGenerationStart={onGenerationStart}
          onGenerationEnd={onGenerationEnd}
          onImageGenerated={onImageGenerated}
        />
      </div>
    </div>
  )
}