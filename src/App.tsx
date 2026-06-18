import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTheme } from '@/hooks/useTheme';
import { useAutoLock } from '@/hooks/useAutoLock';
import { ToastContainer } from '@/components/ui/Toast';
import { Layout } from '@/components/layout/Layout';
import { Register } from '@/components/auth/Register';
import { Login } from '@/components/auth/Login';
import { Unlock } from '@/components/auth/Unlock';
import { Vault } from '@/components/vault/Vault';
import { Settings } from '@/components/settings/Settings';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isLocked } = useAuthStore();
  
  if (isLocked) {
    return <Navigate to="/unlock" replace />;
  }
  
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isLocked } = useAuthStore();
  
  if (!isLocked) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const { theme } = useTheme();
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadAuthSettings = useAuthStore((s) => s.loadSettings);
  
  useAutoLock();

  useEffect(() => {
    loadSettings();
    loadAuthSettings();
  }, [loadSettings, loadAuthSettings]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col" data-theme={theme}>
        <Routes>
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/unlock"
            element={
              <PublicRoute>
                <Unlock />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout>
                  <Vault />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </div>
    </BrowserRouter>
  );
}