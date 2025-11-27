import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './utils/supabase/info.tsx';
import Login from './components/Login';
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
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  );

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
    setCurrentPage('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600">Carregando...</div>
      </div>
    );
  }

  if (!accessToken) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentPage} />;
      case 'people':
        return <PeoplePage />;
      case 'activities':
        return <ActivitiesPage />;
      case 'register':
        return <RegisterActivityPage />;
      case 'records':
        return <RecordsPage />;
      case 'ranking':
        return <RankingPage />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <AppProvider accessToken={accessToken}>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage} onLogout={handleLogout}>
        {renderPage()}
      </Layout>
    </AppProvider>
  );
}
