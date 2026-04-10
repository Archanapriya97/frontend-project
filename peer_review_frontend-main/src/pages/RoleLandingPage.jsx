import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RoleLandingPage() {
  const { user } = useAuth();

  if (user?.role === "ADMIN") {
    return <Navigate to="/app/admin" replace />;
  }

  return <Navigate to="/app/student" replace />;
}
