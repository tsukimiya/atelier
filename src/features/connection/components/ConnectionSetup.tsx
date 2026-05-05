import { Button } from '@/shared/ui/components/button'
import { Input } from '@/shared/ui/components/input'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/ui/components/card'
import { Badge } from '@/shared/ui/components/badge'
import { useTranslation } from 'react-i18next'
import { useConnectionStore } from '../store/connectionStore'
import { useConnectionTest } from '../hooks/useConnectionTest'

export function ConnectionSetup() {
  const {
    serverUrl,
    isConnected,
    lastError,
    connectionHistory,
    setServerUrl,
    removeConnection,
  } = useConnectionStore()
  const { mutate: testConnection, isPending } = useConnectionTest()
  const { t } = useTranslation()

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t('connection.title')}</span>
          <Badge variant={isConnected ? 'default' : 'destructive'}>
            {isConnected ? t('connection.connected') : t('connection.disconnected')}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            type="url"
            value={serverUrl}
            onChange={(e) => setServerUrl(e.target.value)}
            placeholder="http://localhost:7860"
            className="flex-1"
          />
          <Button
            onClick={() => testConnection()}
            disabled={isPending || !serverUrl}
          >
            {isPending ? t('connection.testing', { defaultValue: 'Testing…' }) : t('connection.testConnection')}
          </Button>
        </div>

        {lastError && (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {lastError}
          </div>
        )}

        {connectionHistory.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              {t('connection.savedConnections', { defaultValue: 'Saved Connections' })}
            </h3>
            <ul className="space-y-1">
              {connectionHistory.map((url) => (
                <li
                  key={url}
                  className="flex items-center justify-between rounded-md px-2 py-1 hover:bg-muted"
                >
                  <button
                    type="button"
                    onClick={() => setServerUrl(url)}
                    className="flex-1 text-left text-sm text-primary hover:underline"
                  >
                    {url}
                  </button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => removeConnection(url)}
                    aria-label={t('connection.remove', { defaultValue: 'Remove {url}', url })}
                  >
                    ×
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
