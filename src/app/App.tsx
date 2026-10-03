
import { QueryProvider } from './providers/QueryProvider'
import { DashboardLayout } from '@/features/dashboard/components/layout/DashboardLayout'

function App() {
  return (
    <QueryProvider>
      <DashboardLayout />
    </QueryProvider>
  )
}

export default App
