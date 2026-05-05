import type { FineTuneState } from '../store/fineTuneStore'

const SLIDER_MAP: Record<string, { negative: string; positive: string }> = {
  luxury: { negative: 'simple', positive: 'lavish' },
  exposure: { negative: 'modest', positive: 'revealing' },
  sexy: { negative: 'innocent', positive: 'seductive' },
  age: { negative: 'young', positive: 'mature' },
  breast: { negative: 'flat chest', positive: 'large breasts' },
  body: { negative: 'slender', positive: 'curvy' },
  detail: { negative: 'simple', positive: 'intricate details' },
  soft: { negative: 'sharp', positive: 'soft focus' },
  contrast: { negative: 'low contrast', positive: 'high contrast' },
  color: { negative: 'muted colors', positive: 'vivid colors' },
  motion: { negative: 'static', positive: 'dynamic pose' },
  fabric: { negative: 'plain', positive: 'detailed fabric' },
  accessory: { negative: 'minimal', positive: 'ornate' },
  hairVolume: { negative: 'sleek hair', positive: 'voluminous hair' },
  eyes: { negative: 'subtle eyes', positive: 'sparkling eyes' },
  shadow: { negative: 'flat lighting', positive: 'dramatic shadows' },
}

export function sliderToTags(state: FineTuneState): string[] {
  const tags: string[] = []
  for (const [key, { negative, positive }] of Object.entries(SLIDER_MAP)) {
    const value = state[key as keyof FineTuneState] as number
    if (value > 0) tags.push(`(${positive}:${value.toFixed(1)})`)
    else if (value < 0) tags.push(`(${negative}:${Math.abs(value).toFixed(1)})`)
  }
  return tags
}

export { SLIDER_MAP }
