import { useTxt2Img, useInterrupt, useProgress } from '@/features/connection/api/hooks'
import { useConnectionStore } from '@/features/connection/store/connectionStore'

export function useGeneration() {
  const mutation = useTxt2Img()
  const interrupt = useInterrupt()
  const isConnected = useConnectionStore((s) => s.isConnected)
  const progress = useProgress(mutation.isPending)

  return { ...mutation, progress, isConnected, interrupt }
}
