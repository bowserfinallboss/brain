import { useOutletContext } from 'react-router-dom'
import type { Project } from '../../../shared/types'

export function useProjectOutletContext() {
  return useOutletContext<{ project: Project }>()
}
