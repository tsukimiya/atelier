import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTagStore } from '@/features/tags/store/tagStore'
import { usePromptBuilder } from '@/features/prompt/hooks/usePromptBuilder'
import type { PromptSections } from '@/features/prompt/hooks/usePromptBuilder'

const mockStorage: Record<string, string> = {}

vi.hoisted(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: {
      getItem: (key: string) => mockStorage[key] ?? null,
      setItem: (key: string, value: string) => { mockStorage[key] = value },
      removeItem: (key: string) => { delete mockStorage[key] },
      clear: () => { for (const key in mockStorage) delete mockStorage[key] },
      length: 0,
      key: () => null,
    },
    writable: true,
    configurable: true,
  })
})

const emptySections: PromptSections = {
  quality: '',
  character: '',
  outfit: '',
  environment: '',
  pose: '',
  r18: '',
}

describe('buildFullPrompt - content rating', () => {
  beforeEach(() => {
    for (const key in mockStorage) delete mockStorage[key]
    useTagStore.getState().setContentRating('general')
  })

  it('includes no prefix for general rating', () => {
    const { result } = renderHook(() => usePromptBuilder())
    const prompt = result.current.buildFullPrompt(emptySections, emptySections)
    expect(prompt).not.toContain('best quality')
    expect(prompt).not.toContain('nsfw')
    expect(prompt).not.toContain('tentacles')
    expect(prompt).toBe('')
  })

  it('includes R15 prefix when rating is r15', () => {
    useTagStore.getState().setContentRating('r15')
    const { result } = renderHook(() => usePromptBuilder())
    const prompt = result.current.buildFullPrompt(emptySections, emptySections)
    expect(prompt).toContain('best quality, soft lighting, gravure style')
  })

  it('includes R18 prefix when rating is r18', () => {
    useTagStore.getState().setContentRating('r18')
    const { result } = renderHook(() => usePromptBuilder())
    const prompt = result.current.buildFullPrompt(emptySections, emptySections)
    expect(prompt).toContain('nsfw, explicit')
  })

  it('includes tentacle prefix when rating is tentacle', () => {
    useTagStore.getState().setContentRating('tentacle')
    const { result } = renderHook(() => usePromptBuilder())
    const prompt = result.current.buildFullPrompt(emptySections, emptySections)
    expect(prompt).toContain('tentacles, dark atmosphere, creature')
  })

  it('preserves manual r18 field alongside rating prefix', () => {
    useTagStore.getState().setContentRating('r18')
    const { result } = renderHook(() => usePromptBuilder())
    const manual: PromptSections = { ...emptySections, r18: 'test r18 content' }
    const prompt = result.current.buildFullPrompt(manual, emptySections)
    expect(prompt).toContain('nsfw, explicit')
    expect(prompt).toContain('test r18 content')
  })
})
