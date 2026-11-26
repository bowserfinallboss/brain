import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tasksDb, type TaskFilters } from './db'
import type { Subtask, Task } from '../../shared/types'

export type { TaskFilters }

function invalidateAll(qc: ReturnType<typeof useQueryClient>) {
  qc.invalidateQueries({ queryKey: ['tasks'] })
  qc.invalidateQueries({ queryKey: ['phases'] })
  qc.invalidateQueries({ queryKey: ['projects'] })
  qc.invalidateQueries({ queryKey: ['dashboard'] })
}

export function useTasks(projectId: string | undefined, filters: TaskFilters = {}) {
  return useQuery({
    queryKey: ['tasks', projectId, filters],
    queryFn: () => tasksDb.list(projectId!, filters),
    enabled: !!projectId,
  })
}

export function useCreateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Task> & { projectId: string; title: string }) => tasksDb.create(data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useUpdateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Task> }) => tasksDb.update(id, data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useDeleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tasksDb.remove(id),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useCreateSubtask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, title }: { taskId: string; title: string }) =>
      tasksDb.createSubtask(taskId, title),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useUpdateSubtask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Subtask> }) =>
      tasksDb.updateSubtask(id, data),
    onSuccess: () => invalidateAll(qc),
  })
}

export function useDeleteSubtask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => tasksDb.removeSubtask(id),
    onSuccess: () => invalidateAll(qc),
  })
}
