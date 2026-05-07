import { useSettingsStore } from '@/features/generation/store/settingsStore'
import { useTagStore } from '@/features/tags/store/tagStore'
import { useNegativePromptStore } from '@/features/prompt/store/negativePromptStore'
import { useManualSectionsStore } from '@/features/prompt/store/manualSectionsStore'
import type { PresetEntry } from '../store/presetStore'

export function captureCurrentState(): Omit<PresetEntry, 'id' | 'timestamp'> {
  const settings = useSettingsStore.getState()
  const tags = useTagStore.getState()
  const manualSections = useManualSectionsStore.getState().sections

  return {
    name: `Preset ${new Date().toLocaleTimeString()}`,
    settings: {
      samplerName: settings.samplerName,
      scheduler: settings.scheduler,
      steps: settings.steps,
      cfgScale: settings.cfgScale,
      seed: settings.seed,
      batchSize: settings.batchSize,
      nIter: settings.nIter,
      width: settings.width,
      height: settings.height,
      clipSkip: settings.clipSkip,
      savePngInfo: settings.savePngInfo,
      enableHr: settings.enableHr,
      hrSamplerName: settings.hrSamplerName,
      hrScale: settings.hrScale,
      hrUpscaler: settings.hrUpscaler,
      hrSecondPassSteps: settings.hrSecondPassSteps,
      denoisingStrength: settings.denoisingStrength,
    },
    tags: tags.selectedTags,
    tagWeights: tags.tagWeights,
    contentRating: tags.contentRating,
    prompt: settings.fullPrompt,
    negativePrompt: useNegativePromptStore.getState().text,
    manualSections,
  }
}

export function applyPreset(preset: PresetEntry): void {
  // Apply generation settings (including fullPrompt)
  useSettingsStore.getState().updateSettings({
    ...(preset.settings as Record<string, unknown>),
    ...(preset.prompt ? { fullPrompt: preset.prompt } : {}),
  })

  // Restore negative prompt
  if (preset.negativePrompt) {
    useNegativePromptStore.getState().setText(preset.negativePrompt)
  }

  // Apply tag state
  const tagStore = useTagStore.getState()

  // Clear existing selections
  tagStore.clearAll()

  // Restore content rating
  if (preset.contentRating) {
    tagStore.setContentRating(preset.contentRating)
  }

  // Restore tags from preset
  if (preset.tags) {
    for (const [category, tagNames] of Object.entries(preset.tags)) {
      for (const tagName of tagNames) {
        tagStore.toggleTag(category, tagName)
      }
    }
  }

  // Restore tag weights
  if (preset.tagWeights) {
    for (const [key, weight] of Object.entries(preset.tagWeights)) {
      const colonIndex = key.indexOf(':')
      if (colonIndex !== -1) {
        const category = key.slice(0, colonIndex)
        const tag = key.slice(colonIndex + 1)
        tagStore.setTagWeight(category, tag, weight)
      }
    }
  }

  // Restore manual sections
  const manualStore = useManualSectionsStore.getState()
  if (preset.manualSections) {
    // v2 プリセット: セクション単位で復元
    manualStore.setSections(preset.manualSections)
  } else if (preset.prompt) {
    // v1 プリセット（旧フォーマット）: プロンプト全体を quality セクションにフォールバック
    manualStore.setSection('quality', preset.prompt)
  }
}
