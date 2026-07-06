import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LoadingState } from './ui.jsx';

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background"><LoadingState label="Validando sesión..." /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}
