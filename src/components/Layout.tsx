import { ReactNode, useState } from 'react';
import { Home, Users, ListChecks, PlusCircle, Trophy, Menu, X, FileText, LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';

type LayoutProps = {
  children: ReactNode;
  onLogout: () => void;
};

export default function Layout({ children, onLogout }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', path: '/', label: 'Dashboard', icon: Home },
    { id: 'people', path: '/people', label: 'Cadastro de Pessoas', icon: Users },
    { id: 'activities', path: '/activities', label: 'Criar Novas Atividades', icon: PlusCircle },
    { id: 'register', path: '/register', label: 'Registrar Atividade', icon: ListChecks },
    { id: 'records', path: '/records', label: 'Registros', icon: FileText },
    { id: 'ranking', path: '/ranking', label: 'Ranking', icon: Trophy },
  ];

  const handleNavigate = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-brBgMain">
      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-brBlue border-b border-brBlueDark px-4 py-3 z-40 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-2 h-6 bg-brYellow rounded-full" />
          <div className="w-2 h-6 bg-brGreen rounded-full" />
          <span className="text-white font-semibold ml-1">Mov Activity</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-brBlueDark rounded-lg text-white transition-colors"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-brBlue z-50 transition-transform duration-300 flex flex-col shadow-xl ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo / Brand */}
        <NavLink to="/" onClick={handleNavigate} className="block p-6 border-b border-brBlueDark hover:bg-brBlueDark transition-colors">
          <div className="flex items-center gap-3">
            <img src="/mov.jpg" alt="Mov Activity Logo" style={{ width: '40px', height: 'auto', borderRadius: '8px' }} />
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">Mov Activity</h2>
              <div className="flex gap-1 mt-1">
                <div className="w-3 h-1 bg-brGreen rounded-full" />
                <div className="w-3 h-1 bg-brYellow rounded-full" />
                <div className="w-3 h-1 bg-brGreen rounded-full" />
              </div>
            </div>
          </div>
        </NavLink>

        {/* Nav */}
        <nav className="p-4 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon as any;
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    onClick={handleNavigate}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        isActive
                          ? 'bg-brGreen text-white shadow-md'
                          : 'text-brBlueLight hover:bg-brBlueDark hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom accent bar + logout */}
        <div className="p-4 border-t border-brBlueDark">
          <div className="flex gap-1 mb-3">
            <div className="flex-1 h-1 bg-brGreen rounded-full" />
            <div className="flex-1 h-1 bg-brYellow rounded-full" />
            <div className="flex-1 h-1 bg-brGreen rounded-full" />
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-brDangerText hover:bg-brDangerHoverDark hover:text-brDangerText rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
