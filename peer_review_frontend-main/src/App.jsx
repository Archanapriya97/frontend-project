import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import AppShell from "./layouts/AppShell";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AuthPage from "./pages/AuthPage";
import RoleLandingPage from "./pages/RoleLandingPage";
import StudentWorkspacePage from "./pages/StudentWorkspacePage";

function AuthGate() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/app" replace /> : <AuthPage />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="/login" element={<AuthGate />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<RoleLandingPage />} />

          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="admin" element={<AdminDashboardPage />} />
          </Route>

          <Route element={<ProtectedRoute role="STUDENT" />}>
            <Route path="student" element={<StudentWorkspacePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
