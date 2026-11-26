import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { decisionsDb } from './db'
import type { Decision } from '../../shared/types'

export function useDecisions(projectId: string | undefined) {
  return useQuery({
    queryKey: ['decisions', projectId],
    queryFn: () => decisionsDb.list(projectId!),
    enabled: !!projectId,
  })
}

export function useCreateDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Decision> & { projectId: string; title: string; decision: string }) =>
      decisionsDb.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['decisions'] }),
  })
}

export function useUpdateDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Decision> }) =>
      decisionsDb.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['decisions'] }),
  })
}

export function useDeleteDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => decisionsDb.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['decisions'] }),
  })
}
