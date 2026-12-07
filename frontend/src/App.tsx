import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import OverviewPage from "./pages/OverviewPage";
import CustomersPage from "./pages/CustomersPage";
import EmployeeWorkspacePage from "./pages/EmployeeWorkspacePage";
import TasksPage from "./pages/TasksPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function ApplicationRoutes() {
  const { user, logout } = useAuth();
  const isEmployee = user?.role === "employee";

  return (
    <>
      {user && (
        <button
          onClick={logout}
          style={{
            position: "fixed",
            top: 52,
            right: 20,
            zIndex: 1000,
            padding: "9px 14px",
            borderRadius: 8,
            border: "1px solid #34445B",
            background: "#101827",
            color: "#F5F7FA",
            cursor: "pointer",
          }}
        >
          Sign out
        </button>
      )}

      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={isEmployee ? <EmployeeWorkspacePage /> : <OverviewPage />}
          />
          <Route
            path="/tasks"
            element={isEmployee ? <Navigate to="/" replace /> : <TasksPage />}
          />
          <Route
            path="/requests"
            element={isEmployee
              ? <Navigate to="/" replace />
              : <PlaceholderPage title="Requests" description="Manage incoming business requests." />}
          />
          <Route
            path="/workflows"
            element={isEmployee
              ? <Navigate to="/" replace />
              : <PlaceholderPage title="Workflows" description="Coordinate business workflows." />}
          />
          <Route
            path="/team"
            element={isEmployee
              ? <Navigate to="/" replace />
              : <PlaceholderPage title="Team" description="Manage employees and departments." />}
          />
          <Route
            path="/customers"
            element={isEmployee ? <Navigate to="/" replace /> : <CustomersPage />}
          />
          <Route
            path="/ai-operations"
            element={isEmployee
              ? <Navigate to="/" replace />
              : <PlaceholderPage title="AI Operations" description="Monitor intelligent operations." />}
          />
          <Route
            path="/settings"
            element={isEmployee
              ? <Navigate to="/" replace />
              : <PlaceholderPage title="Settings" description="Configure your workspace." />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ApplicationRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
