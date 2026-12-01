import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { phasesDb } from './db'
import type { Phase } from '../../shared/types'

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['phases'] })
  qc.invalidateQueries({ queryKey: ['projects'] })
  qc.invalidateQueries({ queryKey: ['dashboard'] })
}

export function usePhases(projectId: string | undefined) {
  return useQuery({
    queryKey: ['phases', projectId],
    queryFn: () => phasesDb.list(projectId!),
    enabled: !!projectId,
  })
}

export function useCreatePhase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Phase> & { projectId: string; name: string }) =>
      phasesDb.create(data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useUpdatePhase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Phase> }) => phasesDb.update(id, data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useDeletePhase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => phasesDb.remove(id),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useMovePhase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: 'up' | 'down' }) =>
      phasesDb.move(id, direction),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useCreatePhasesFromTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, phases }: { projectId: string; phases: Partial<Phase>[] }) =>
      phasesDb.createMany(projectId, phases),
    onSuccess: () => invalidateAll(qc),
  })
}
