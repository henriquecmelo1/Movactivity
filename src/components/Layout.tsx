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
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-slate-200 px-4 py-3 z-40 flex items-center justify-between">
        <span className="text-slate-900">Sistema de Gerenciamento</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-slate-100 rounded-lg"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0`}
      >
        <NavLink to="/" onClick={handleNavigate} className="block p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <img src="src/images/mov.jpg" alt="Mov Activity Logo" style={{ width: '40px', height: 'auto' }} />
            <h2 className="text-slate-900">Mov Activity</h2>
          </div>
        </NavLink>

        <nav className="p-4">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon as any;
              return (
                <li key={item.id}>
                  <NavLink
                    to={item.path}
                    onClick={handleNavigate}
                    className={({ isActive }) =>
                      `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
