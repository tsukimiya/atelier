import { AppProviders } from './providers'
import { AppLayout } from './layout'

export default function App() {
  return (
    <AppProviders>
      <AppLayout />
    </AppProviders>
  )
}