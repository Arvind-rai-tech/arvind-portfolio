import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

interface ProtectedRouteProps {
  children: ReactNode
}

function ProtectedRoute({
  children
}: ProtectedRouteProps) {

  const token = sessionStorage.getItem('adminToken')

  if (!token) {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute