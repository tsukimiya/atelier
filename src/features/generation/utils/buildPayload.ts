import type { Txt2ImgRequest } from '@/shared/types/sd-api'
import type { useSettingsStore } from '../store/settingsStore'

export function buildTxt2ImgPayload(
  fullPrompt: string,
  negativePrompt: string,
  settings: ReturnType<typeof useSettingsStore.getState>,
): Txt2ImgRequest {
  return {
    prompt: fullPrompt,
    negative_prompt: negativePrompt,
    sampler_name: settings.samplerName,
    scheduler: settings.scheduler,
    steps: settings.steps,
    cfg_scale: settings.cfgScale,
    seed: settings.seed,
    batch_size: settings.batchSize,
    n_iter: settings.nIter,
    width: settings.width,
    height: settings.height,
    enable_hr: settings.enableHr,
    hr_sampler_name: settings.enableHr ? settings.hrSamplerName : undefined,
    hr_scale: settings.enableHr ? settings.hrScale : undefined,
    hr_upscaler: settings.enableHr ? settings.hrUpscaler : undefined,
    hr_second_pass_steps: settings.enableHr ? settings.hrSecondPassSteps : undefined,
    denoising_strength: settings.enableHr ? settings.denoisingStrength : undefined,
    save_images: true,
  }
}
