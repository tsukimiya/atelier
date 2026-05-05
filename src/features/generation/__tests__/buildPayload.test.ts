import { describe, it, expect, vi } from 'vitest'
import { buildTxt2ImgPayload } from '../utils/buildPayload'
import type { GenerationSettingsState } from '../store/settingsStore'

function createMockSettings(
  overrides: Partial<GenerationSettingsState> = {},
): GenerationSettingsState {
  return {
    samplerName: 'DPM++ 2M Karras',
    scheduler: 'automatic',
    steps: 28,
    cfgScale: 7,
    seed: -1,
    batchSize: 1,
    nIter: 1,
    width: 512,
    height: 512,
    clipSkip: 2,
    savePngInfo: true,
    enableHr: false,
    hrSamplerName: 'DPM++ 2M Karras',
    hrScale: 2,
    hrUpscaler: 'R-ESRGAN 4x+ Anime6B',
    hrSecondPassSteps: 10,
    denoisingStrength: 0.55,
    updateSettings: vi.fn(),
    resetToDefaults: vi.fn(),
    applyPreset: vi.fn(),
    ...overrides,
  }
}

describe('buildTxt2ImgPayload', () => {
  it('returns correct Txt2ImgRequest with all fields mapped', () => {
    const settings = createMockSettings()
    const result = buildTxt2ImgPayload('prompt text', 'negative text', settings)

    expect(result.prompt).toBe('prompt text')
    expect(result.negative_prompt).toBe('negative text')
    expect(result.sampler_name).toBe('DPM++ 2M Karras')
    expect(result.scheduler).toBe('automatic')
    expect(result.steps).toBe(28)
    expect(result.cfg_scale).toBe(7)
    expect(result.seed).toBe(-1)
    expect(result.batch_size).toBe(1)
    expect(result.n_iter).toBe(1)
    expect(result.width).toBe(512)
    expect(result.height).toBe(512)
    expect(result.enable_hr).toBe(false)
    expect(result.save_images).toBe(true)
    expect(result.hr_sampler_name).toBeUndefined()
    expect(result.hr_scale).toBeUndefined()
    expect(result.hr_upscaler).toBeUndefined()
    expect(result.hr_second_pass_steps).toBeUndefined()
    expect(result.denoising_strength).toBeUndefined()
  })

  it('includes HR fields when enableHr is true', () => {
    const settings = createMockSettings({ enableHr: true })
    const result = buildTxt2ImgPayload('p', 'n', settings)

    expect(result.enable_hr).toBe(true)
    expect(result.hr_sampler_name).toBe('DPM++ 2M Karras')
    expect(result.hr_scale).toBe(2)
    expect(result.hr_upscaler).toBe('R-ESRGAN 4x+ Anime6B')
    expect(result.hr_second_pass_steps).toBe(10)
    expect(result.denoising_strength).toBe(0.55)
  })

  it('omits HR fields when enableHr is false', () => {
    const settings = createMockSettings({ enableHr: false })
    const result = buildTxt2ImgPayload('p', 'n', settings)

    expect(result.enable_hr).toBe(false)
    expect(result.hr_sampler_name).toBeUndefined()
    expect(result.hr_scale).toBeUndefined()
    expect(result.hr_upscaler).toBeUndefined()
    expect(result.hr_second_pass_steps).toBeUndefined()
    expect(result.denoising_strength).toBeUndefined()
  })
})
