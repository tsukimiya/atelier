import { describe, it, expect, beforeEach, vi } from 'vitest'
import { loadRatingData, clearRatingCache } from '../loadRatingData'

const mockR15Data = {
  categories: [
    {
      name: 'Test Category',
      tags: [{ id: 'test_1', label: 'Test Tag', weight: 1.0 }],
    },
  ],
}

describe('loadRatingData', () => {
  beforeEach(() => {
    clearRatingCache()
    vi.restoreAllMocks()
  })

  it('fetches and parses rating data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockR15Data),
    } as Response)

    const data = await loadRatingData('r15')
    expect(data.categories).toHaveLength(1)
    expect(data.categories[0].name).toBe('Test Category')
    expect(data.error).toBeUndefined()
  })

  it('caches results (no duplicate fetch)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockR15Data),
    } as Response)

    await loadRatingData('r15')
    await loadRatingData('r15')
    expect(fetchSpy).toHaveBeenCalledTimes(1)
  })

  it('returns error flag on network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'))

    const data = await loadRatingData('r18')
    expect(data.categories).toEqual([])
    expect(data.error).toBe(true)
  })

  it('returns error flag on invalid JSON structure', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ invalid: true }),
    } as Response)

    const data = await loadRatingData('tentacle')
    expect(data.error).toBe(true)
  })
})
