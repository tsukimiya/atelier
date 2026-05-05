import { describe, it, expect } from 'vitest'
import { sliderToTags } from '../utils/sliderToTags'
import type { FineTuneState } from '../store/fineTuneStore'

const zeroState: FineTuneState = {
  luxury: 0,
  exposure: 0,
  sexy: 0,
  age: 0,
  breast: 0,
  body: 0,
  detail: 0,
  soft: 0,
  contrast: 0,
  color: 0,
  motion: 0,
  fabric: 0,
  accessory: 0,
  hairVolume: 0,
  eyes: 0,
  shadow: 0,
  setValue: () => {},
  resetAll: () => {},
}

describe('sliderToTags', () => {
  it('returns empty array when all values are zero', () => {
    expect(sliderToTags(zeroState)).toEqual([])
  })

  it('returns positive tag when value is > 0', () => {
    const state = { ...zeroState, luxury: 0.5 }
    expect(sliderToTags(state)).toEqual(['(lavish:0.5)'])
  })

  it('returns negative tag when value is < 0', () => {
    const state = { ...zeroState, luxury: -0.7 }
    expect(sliderToTags(state)).toEqual(['(simple:0.7)'])
  })

  it('returns absolute value in negative tag', () => {
    const state = { ...zeroState, exposure: -1 }
    expect(sliderToTags(state)).toEqual(['(modest:1.0)'])
  })

  it('returns multiple tags for multiple non-zero values', () => {
    const state = { ...zeroState, luxury: 0.3, shadow: -0.5, motion: 1 }
    expect(sliderToTags(state)).toEqual([
      '(lavish:0.3)',
      '(dynamic pose:1.0)',
      '(flat lighting:0.5)',
    ])
  })

  it('clamps value to 1.0 at maximum', () => {
    const state = { ...zeroState, body: 1 }
    expect(sliderToTags(state)).toEqual(['(curvy:1.0)'])
  })

  it('formats float to one decimal place', () => {
    const state = { ...zeroState, breast: 0.666 }
    expect(sliderToTags(state)).toEqual(['(large breasts:0.7)'])
  })

  it('handles all 16 sliders at extreme values', () => {
    const state: FineTuneState = {
      ...zeroState,
      luxury: 1,
      exposure: -1,
      sexy: 1,
      age: -1,
      breast: 1,
      body: -1,
      detail: 1,
      soft: -1,
      contrast: 1,
      color: -1,
      motion: 1,
      fabric: -1,
      accessory: 1,
      hairVolume: -1,
      eyes: 1,
      shadow: -1,
    }
    const result = sliderToTags(state)
    expect(result).toHaveLength(16)
    expect(result).toContain('(lavish:1.0)')
    expect(result).toContain('(modest:1.0)')
    expect(result).toContain('(seductive:1.0)')
    expect(result).toContain('(young:1.0)')
    expect(result).toContain('(large breasts:1.0)')
    expect(result).toContain('(slender:1.0)')
    expect(result).toContain('(intricate details:1.0)')
    expect(result).toContain('(sharp:1.0)')
    expect(result).toContain('(high contrast:1.0)')
    expect(result).toContain('(muted colors:1.0)')
    expect(result).toContain('(dynamic pose:1.0)')
    expect(result).toContain('(plain:1.0)')
    expect(result).toContain('(ornate:1.0)')
    expect(result).toContain('(sleek hair:1.0)')
    expect(result).toContain('(sparkling eyes:1.0)')
    expect(result).toContain('(flat lighting:1.0)')
  })
})
