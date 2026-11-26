import { useQuery } from '@tanstack/react-query'
import { getDashboard } from './db'
import type { DashboardData } from '../../shared/types'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: (): Promise<DashboardData> => getDashboard(),
  })
}
