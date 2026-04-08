import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  allowedRoles: Array<"PRINCIPAL" | "ADMIN" | "TEACHER" | "STUDENT" | "PARENT" | "SCHOOL_ADMIN">;
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuthStore();

  // 1. Wait for the initial token check (hydration) to finish
  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  // 2. Not logged in? Send to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Logged in, but wrong role? Send to a safe fallback (or login)
  if (!allowedRoles.includes(user.role)) {
    console.warn(`Access Denied: ${user.role} attempted to access an admin route.`);
    // You could route them to a specific /unauthorized page, but /login is a safe default
    return <Navigate to="/login" replace />;
  }

  // 4. Authorized! Render the child routes
  return <Outlet />;
}