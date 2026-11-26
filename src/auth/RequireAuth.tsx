import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthProvider'

export function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()
  const qc = useQueryClient()

  // Ao sair, limpa o cache para não mostrar dados de uma sessão anterior.
  useEffect(() => {
    if (!loading && !session) qc.clear()
  }, [session, loading, qc])

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">Carregando…</div>
  }
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
