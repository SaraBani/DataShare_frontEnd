import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './AuthContext'

/** Réserve les pages qu'il contient aux utilisateurs connectés. */
export default function RequireAuth() {
  const { session } = useAuth()
  const { pathname } = useLocation()

  // « from » permet de revenir à la page demandée après la connexion.
  if (!session) return <Navigate to="/login" replace state={{ from: pathname }} />
  return <Outlet />
}
