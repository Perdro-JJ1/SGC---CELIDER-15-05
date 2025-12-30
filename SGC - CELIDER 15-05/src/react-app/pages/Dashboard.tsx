import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Home, School, ClipboardList, FileText, Users, LogOut, Menu, X, Settings } from "lucide-react";
import CentersPage from "./admin/CentersPage";
import WorkshopsPage from "./admin/WorkshopsPage";
import EvaluationsPage from "./admin/EvaluationsPage";
import VolunteersPage from "./admin/VolunteersPage";
import SettingsPage from "./admin/SettingsPage";
import VolunteerView from "./volunteer/VolunteerView";

type User = {
  id: number;
  username?: string;
  name?: string;
  role: 'admin' | 'volunteer';
};

type AppSettings = {
  app_name: string;
  app_logo_url: string | null;
  theme: string;
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'centers' | 'workshops' | 'evaluations' | 'volunteers' | 'settings'>('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [appSettings, setAppSettings] = useState<AppSettings>({ app_name: 'TrainHub', app_logo_url: null, theme: 'light' });
  const navigate = useNavigate();

  useEffect(() => {
    const userData = sessionStorage.getItem('user');
    if (!userData) {
      navigate('/');
      return;
    }
    setUser(JSON.parse(userData));
    loadSettings();
  }, [navigate]);

  const loadSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      const data = await response.json();
      setAppSettings(data);
      document.documentElement.classList.toggle('dark', data.theme === 'dark');
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  if (user.role === 'volunteer') {
    return <VolunteerView user={user} onLogout={handleLogout} appSettings={appSettings} />;
  }

  const menuItems = [
    { id: 'home' as const, icon: Home, label: 'Inicio' },
    { id: 'centers' as const, icon: School, label: 'Centros Educativos' },
    { id: 'workshops' as const, icon: ClipboardList, label: 'Capacitaciones' },
    { id: 'evaluations' as const, icon: FileText, label: 'Evaluaciones' },
    { id: 'volunteers' as const, icon: Users, label: 'Voluntarios' },
    { id: 'settings' as const, icon: Settings, label: 'Configuración' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-800 shadow-xl transition-all duration-300 z-50 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-3">
                {appSettings.app_logo_url ? (
                  <img 
                    src={appSettings.app_logo_url} 
                    alt={appSettings.app_name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                )}
                <div>
                  <h1 className="font-bold text-gray-900 dark:text-white">{appSettings.app_name}</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Admin Panel</p>
                </div>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5 text-gray-700 dark:text-gray-300" /> : <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="font-medium">Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <div className="p-8">
          {activeTab === 'home' && (
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Bienvenido, {user.username}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Sistema de gestión de capacitaciones y voluntarios
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.slice(1).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 group border border-gray-200 dark:border-gray-700"
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <item.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">{item.label}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Gestionar {item.label.toLowerCase()}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {activeTab === 'centers' && <CentersPage />}
          {activeTab === 'workshops' && <WorkshopsPage />}
          {activeTab === 'evaluations' && <EvaluationsPage />}
          {activeTab === 'volunteers' && <VolunteersPage />}
          {activeTab === 'settings' && <SettingsPage />}
        </div>
      </main>
    </div>
  );
}
