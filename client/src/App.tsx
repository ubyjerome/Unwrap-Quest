import { Gift } from "./components/icons";
import { useEffect, type ReactNode } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { PageShell } from "./components/PageShell";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { AccountPage } from "./pages/AccountPage";
import { CreateGroupPage } from "./pages/CreateGroupPage";
import { DashboardPage } from "./pages/DashboardPage";
import { GroupPage } from "./pages/GroupPage";
import { JoinGroupPage } from "./pages/JoinGroupPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { SplashPage } from "./pages/SplashPage";

function LoadingScreen() {
  return (
    <PageShell className="items-center justify-center">
      <div className="flex flex-col items-center text-center">
        <span className="animate-floaty flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-gold/40 bg-gold/10 text-gold shadow-gold">
          <Gift className="h-10 w-10" aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm font-bold text-cream-300">Warming up the sleigh...</p>
      </div>
    </PageShell>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return user ? <DashboardPage /> : <SplashPage />;
}

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/groups/new"
              element={
                <RequireAuth>
                  <CreateGroupPage />
                </RequireAuth>
              }
            />
            <Route
              path="/groups/join"
              element={
                <RequireAuth>
                  <JoinGroupPage />
                </RequireAuth>
              }
            />
            <Route
              path="/groups/:id"
              element={
                <RequireAuth>
                  <GroupPage />
                </RequireAuth>
              }
            />
            <Route
              path="/account"
              element={
                <RequireAuth>
                  <AccountPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
