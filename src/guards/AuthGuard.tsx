// src/guards/AuthGuard.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function AuthGuard() {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  // Allow access to login and reset-password pages without authentication
  const publicPaths = ['/login', '/reset-password', '/customer/products', '/',];
  const isPublicPath = publicPaths.includes(location.pathname);

  if (isLoading) {
    // Show nothing while checking initial auth (or a loading spinner)
    return null;
  }

  // If not authenticated and trying to access protected route, redirect to login
  if (!isAuthenticated && !isPublicPath) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // If authenticated and trying to access login page, redirect to dashboard
  if (isAuthenticated && location.pathname === '/login') {
    return <Navigate to="/order/manage" replace />;
  }

  return <Outlet />;
}
