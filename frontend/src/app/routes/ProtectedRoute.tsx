import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "@/entities/session";
import { Spinner } from "@/shared/ui/Spinner";

export function ProtectedRoute() {
  const { status } = useSession();

  if (status === "loading") return <Spinner />;
  if (status === "guest") return <Navigate to="/login" replace />;
  return <Outlet />;
}
