import { Navigate, Outlet } from "react-router-dom";

type RoleGuardProps = {
  allowedRoles: string[];
};

function useUserRole() {
  // Replace with real logic (fetch from user store, JWT, etc.)
  return localStorage.getItem("role") || "guest";
}

export default function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const userRole = useUserRole();

  if (!allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
