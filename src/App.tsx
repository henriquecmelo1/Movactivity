import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './utils/supabase/info.tsx';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import PeoplePage from './components/PeoplePage';
import ActivitiesPage from './components/ActivitiesPage';
import RegisterActivityPage from './components/RegisterActivityPage';
import RankingPage from './components/RankingPage';
import RecordsPage from './components/RecordsPage';
import { AppProvider } from './components/AppContext';

export default function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient(`https://${projectId}.supabase.co`, publicAnonKey);

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.access_token) {
        setAccessToken(session.access_token);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token) {
        setAccessToken(session.access_token);
      } else {
        setAccessToken(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (token: string) => {
    setAccessToken(token);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600">Carregando...</div>
      </div>
    );
  }

  // Protected layout for authenticated routes
  const ProtectedLayout = ({ onLogout }: { onLogout: () => void }) => {
    const location = useLocation();
    if (!accessToken) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return (
      <Layout onLogout={onLogout}>
        <Outlet />
      </Layout>
    );
  };

  return (
    <BrowserRouter>
      <AppProvider accessToken={accessToken}>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/signup" element={<Signup onLogin={handleLogin} />} />

          <Route path="/" element={<ProtectedLayout onLogout={handleLogout} />}>
            <Route index element={<Dashboard />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="activities" element={<ActivitiesPage />} />
            <Route path="register" element={<RegisterActivityPage />} />
            <Route path="records" element={<RecordsPage />} />
            <Route path="ranking" element={<RankingPage />} />
          </Route>

          {/* fallback - redirect to dashboard or login based on auth */}
          <Route path="*" element={accessToken ? <Navigate to="/" /> : <Navigate to="/login" />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}