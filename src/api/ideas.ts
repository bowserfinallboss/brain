import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ideasDb } from './db'
import type { Idea } from '../../shared/types'

export function useIdeas(archived = false) {
  return useQuery({
    queryKey: ['ideas', archived],
    queryFn: () => ideasDb.list(archived),
  })
}

export function useCreateIdea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Idea>) => ideasDb.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ideas'] }),
  })
}

export function useUpdateIdea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Idea> }) => ideasDb.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ideas'] }),
  })
}

export function useArchiveIdea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      ideasDb.archive(id, archived),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ideas'] }),
  })
}

export function useDeleteIdea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ideasDb.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ideas'] }),
  })
}

export function useConvertIdea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => ideasDb.convert(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ideas'] })
      qc.invalidateQueries({ queryKey: ['projects'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
