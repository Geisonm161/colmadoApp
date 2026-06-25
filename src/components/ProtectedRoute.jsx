import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center bg-background text-primary">Cargando núcleo...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
