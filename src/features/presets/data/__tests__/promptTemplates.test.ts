import { describe, it, expect } from 'vitest'
import { promptTemplates } from '../promptTemplates'

const expectedNames = [
  'Lazy NSFW / Saigado Horosuke',
  'Explicit VN CG / Horror Gloss',
  'Sensitive Newest Quality',
  'Lazypos Quality Base',
]

describe('promptTemplates', () => {
  it('contains 4 templates', () => {
    expect(promptTemplates).toHaveLength(4)
  })

  it('each template has required fields', () => {
    for (const template of promptTemplates) {
      expect(template).toHaveProperty('id')
      expect(template).toHaveProperty('nameJa')
      expect(template).toHaveProperty('nameEn')
      expect(template).toHaveProperty('prompt')
      expect(template).toHaveProperty('negativePrompt')
    }
  })

  it('each template has non-empty prompt', () => {
    for (const template of promptTemplates) {
      expect(template.prompt).toBeTruthy()
      expect(typeof template.prompt).toBe('string')
    }
  })

  it('template names match expected', () => {
    const names = promptTemplates.map((t) => t.nameEn)
    expect(names).toEqual(expectedNames)
  })
})
