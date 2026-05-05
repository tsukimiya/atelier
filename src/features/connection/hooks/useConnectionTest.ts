import { useMutation } from '@tanstack/react-query'
import { useConnectionStore } from '../store/connectionStore'

export function useConnectionTest() {
  const { serverUrl, setConnected, setLastError, saveConnection } = useConnectionStore()

  return useMutation({
    mutationFn: async () => {
      const normalized = serverUrl.endsWith('/') ? serverUrl.slice(0, -1) : serverUrl
      const res = await fetch(`${normalized}/sdapi/v1/cmd-flags`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    },
    onSuccess: () => {
      setConnected(true)
      setLastError(null)
      saveConnection(serverUrl)
    },
    onError: (error: Error) => {
      setConnected(false)
      const msg = error.message
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError'))
        setLastError(`Cannot reach server — check if SD WebUI is running at ${serverUrl}`)
      else if (msg.includes('403'))
        setLastError('CORS blocked — add `--cors-allow-origins=http://localhost:5174` to your SD WebUI launch command')
      else if (msg.includes('401'))
        setLastError('Authentication required — add `--api-auth username:password` to launch command')
      else
        setLastError(`Server error: ${msg}`)
    },
  })
}
