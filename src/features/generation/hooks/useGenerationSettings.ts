import { useSettingsStore } from "../store/settingsStore"
import { useForm, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { generationSettingsSchema, type GenerationSettings } from "@/shared/types/schemas"

export function useGenerationSettings() {
  const store = useSettingsStore()
  const form = useForm<GenerationSettings>({
    resolver: zodResolver(generationSettingsSchema) as Resolver<GenerationSettings>,
    defaultValues: {
      sampler_name: store.samplerName,
      scheduler: store.scheduler,
      steps: store.steps,
      cfg_scale: store.cfgScale,
      seed: store.seed,
      batch_size: store.batchSize,
      n_iter: store.nIter,
      width: store.width,
      height: store.height,
      enable_hr: store.enableHr,
      hr_sampler_name: store.hrSamplerName,
      hr_scale: store.hrScale,
      hr_upscaler: store.hrUpscaler,
      hr_second_pass_steps: store.hrSecondPassSteps,
      denoising_strength: store.denoisingStrength,
    },
  })

  const onSubmit = (data: GenerationSettings) => {
    store.updateSettings({
      samplerName: data.sampler_name,
      scheduler: data.scheduler,
      steps: data.steps,
      cfgScale: data.cfg_scale,
      seed: data.seed,
      batchSize: data.batch_size,
      nIter: data.n_iter,
      width: data.width,
      height: data.height,
      enableHr: data.enable_hr ?? false,
      hrSamplerName: data.hr_sampler_name ?? "DPM++ 2M Karras",
      hrScale: data.hr_scale ?? 2,
      hrUpscaler: data.hr_upscaler ?? "",
      hrSecondPassSteps: data.hr_second_pass_steps ?? 0,
      denoisingStrength: data.denoising_strength ?? 0.55,
    })
  }

  return { form, onSubmit }
}
