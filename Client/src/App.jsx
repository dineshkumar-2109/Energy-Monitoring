import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { ROLES, useAuth } from "./Context/auth";
import { AuthProvider } from "./Context/AuthContext.jsx";
import { ToastProvider } from "./Components/ui/Toast.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import AppLayout from "./Components/layout/AppLayout.jsx";
import { FullPageSpinner } from "./Components/ui/Feedback.jsx";

// Each page is loaded on demand so the first load stays small.
const LoginPage = lazy(() => import("./Pages/LoginPage.jsx"));
const Dashboard = lazy(() => import("./Pages/Dashboard.jsx"));
const LinesPage = lazy(() => import("./Pages/LinesPage.jsx"));
const LineDetailsPage = lazy(() => import("./Pages/LineDetailsPage.jsx"));
const Alerts = lazy(() => import("./Pages/Alerts.jsx"));
const AlertRules = lazy(() => import("./Pages/AlertRules.jsx"));
const UserPage = lazy(() => import("./Pages/UserPage.jsx"));
const AboutPage = lazy(() => import("./Pages/AboutPage.jsx"));
const NotFoundPage = lazy(() => import("./Pages/NotFoundPage.jsx"));
const UnauthorizedPage = lazy(() => import("./Pages/UnauthorizedPage.jsx"));

// "/" sends people where they belong.
function HomeRedirect() {
  const { user, status } = useAuth();
  if (status === "loading") return <FullPageSpinner />;
  return <Navigate to={user ? "/dashboard" : "/login"} replace />;
}

const ADMIN = [ROLES.Admin];
const ADMIN_OR_MANAGER = [ROLES.Admin, ROLES.Manager];

const router = createBrowserRouter([
  { path: "/", element: <HomeRedirect /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/about", element: <AboutPage /> },
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "alerts", element: <Alerts /> },
      { path: "unauthorized", element: <UnauthorizedPage /> },
      { path: "lines", element: <ProtectedRoute roles={ADMIN_OR_MANAGER}><LinesPage /></ProtectedRoute> },
      { path: "lines/:lineId", element: <ProtectedRoute roles={ADMIN_OR_MANAGER}><LineDetailsPage /></ProtectedRoute> },
      { path: "alert-rules", element: <ProtectedRoute roles={ADMIN}><AlertRules /></ProtectedRoute> },
      { path: "users", element: <ProtectedRoute roles={ADMIN}><UserPage /></ProtectedRoute> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Suspense fallback={<FullPageSpinner />}>
          <RouterProvider router={router} />
        </Suspense>
      </ToastProvider>
    </AuthProvider>
  );
}
