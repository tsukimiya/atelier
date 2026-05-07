import { useTranslation } from 'react-i18next'
import { SettingsForm } from './SettingsForm'
import { GenerateButton } from './GenerateButton'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/components/tabs'
import { LoraBrowser } from '@/features/models/components/LoraBrowser'
import { PresetManager } from '@/features/presets/components/PresetManager'
import { ModelSelector } from '@/features/models/components/ModelSelector'
import { useSettingsStore } from '../store/settingsStore'
import { useNegativePromptStore } from '@/features/prompt/store/negativePromptStore'

interface SettingsPanelProps {
  onGenerationStart?: () => void
  onGenerationEnd?: () => void
  onImageGenerated?: (imageBase64: string, seed: number) => void
}

export function SettingsPanel({ onGenerationStart, onGenerationEnd, onImageGenerated }: SettingsPanelProps) {
  const { t } = useTranslation()
  const fullPrompt = useSettingsStore((s) => s.fullPrompt)
  const negativePrompt = useNegativePromptStore((s) => s.text)
  return (
    <div className="h-full flex flex-col p-4">
      <Tabs defaultValue="generation" className="h-full flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="generation">{t('generation.tabs.generation')}</TabsTrigger>
            <TabsTrigger value="lora">{t('generation.tabs.lora')}</TabsTrigger>
            <TabsTrigger value="presets">{t('generation.tabs.presets')}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="generation" className="flex-1 overflow-auto mt-0" forceMount>
          <ModelSelector className="mb-4" />
          <SettingsForm />
        </TabsContent>
        <TabsContent value="lora" className="flex-1 overflow-auto mt-0" forceMount>
          <div className="px-1 py-2">
            <LoraBrowser />
          </div>
        </TabsContent>
        <TabsContent value="presets" className="flex-1 overflow-auto mt-0" forceMount>
          <div className="px-1 py-2">
            <PresetManager />
          </div>
        </TabsContent>
      </Tabs>
      <div className="mt-4">
        <GenerateButton
          fullPrompt={fullPrompt}
          negativePrompt={negativePrompt}
          onGenerationStart={onGenerationStart}
          onGenerationEnd={onGenerationEnd}
          onImageGenerated={onImageGenerated}
        />
      </div>
    </div>
  )
}