import { describe, it, expect, beforeEach } from 'vitest'

// Mock persist to be a pass-through so the store works without localStorage
vi.mock('zustand/middleware', () => ({
  persist: (config: unknown) => config,
}))

import { useModelStore } from '../modelStore'

describe('modelStore', () => {
  beforeEach(() => {
    useModelStore.setState({ selectedModel: '' })
  })

  it('has empty selectedModel by default', () => {
    const state = useModelStore.getState()
    expect(state.selectedModel).toBe('')
  })

  it('setSelectedModel updates the selected model', () => {
    useModelStore.getState().setSelectedModel('test-model.safetensors')
    expect(useModelStore.getState().selectedModel).toBe('test-model.safetensors')
  })

  it('clearSelectedModel resets selectedModel to empty string', () => {
    useModelStore.getState().setSelectedModel('test-model.safetensors')
    useModelStore.getState().clearSelectedModel()
    expect(useModelStore.getState().selectedModel).toBe('')
  })

  it('setSelectedModel overwrites previous selection', () => {
    useModelStore.getState().setSelectedModel('first.safetensors')
    useModelStore.getState().setSelectedModel('second.safetensors')
    expect(useModelStore.getState().selectedModel).toBe('second.safetensors')
  })

  it('setSelectedModel accepts empty string', () => {
    useModelStore.getState().setSelectedModel('something.safetensors')
    useModelStore.getState().setSelectedModel('')
    expect(useModelStore.getState().selectedModel).toBe('')
  })
})
