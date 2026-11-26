import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { milestonesDb } from './db'
import type { Milestone } from '../../shared/types'

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['milestones'] })
  qc.invalidateQueries({ queryKey: ['projects'] })
  qc.invalidateQueries({ queryKey: ['dashboard'] })
}

export function useMilestones(projectId: string | undefined) {
  return useQuery({
    queryKey: ['milestones', projectId],
    queryFn: () => milestonesDb.list(projectId!),
    enabled: !!projectId,
  })
}

export function useCreateMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Milestone> & { projectId: string; name: string; date: string }) =>
      milestonesDb.create(data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useUpdateMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Milestone> }) =>
      milestonesDb.update(id, data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useDeleteMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => milestonesDb.remove(id),
    onSuccess: () => invalidateAll(qc),
  })
}
