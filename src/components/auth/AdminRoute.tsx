import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { ReactNode } from 'react'

export function AdminRoute({ children }: { children: ReactNode }) {
  const currentUser = useAuthStore((s) => s.currentUser)

  if (!currentUser) return <Navigate to="/login" replace />
  if (currentUser.role !== 'admin') return <Navigate to="/" replace />

  return <>{children}</>
}
