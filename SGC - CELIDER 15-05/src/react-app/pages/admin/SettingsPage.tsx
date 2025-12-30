import { useEffect, useState, useRef } from "react";
import { Settings, Image, Moon, Sun, Save } from "lucide-react";

type AppSettings = {
  app_name: string;
  app_logo_url: string | null;
  theme: string;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>({
    app_name: 'TrainHub',
    app_logo_url: null,
    theme: 'light',
  });
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const response = await fetch('/api/settings');
    const data = await response.json();
    setSettings(data);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: settings.app_name,
          theme: settings.theme,
        }),
      });
      
      // Apply theme immediately
      document.documentElement.classList.toggle('dark', settings.theme === 'dark');
      
      alert('Configuración guardada exitosamente');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'app');
      formData.append('id', '1');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const { url } = await response.json();
        
        await fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appLogoUrl: url }),
        });
        
        loadSettings();
      }
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Configuración</h1>
          <p className="text-gray-600 dark:text-gray-400">Personaliza la apariencia de la aplicación</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Logo Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Image className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Logo de la App</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Personaliza el logo</p>
            </div>
          </div>

          <div className="flex flex-col items-center space-y-4">
            {settings.app_logo_url ? (
              <img 
                src={settings.app_logo_url} 
                alt="App Logo"
                className="w-32 h-32 rounded-2xl object-cover shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Settings className="w-16 h-16 text-white" />
              </div>
            )}

            <input
              type="file"
              ref={logoInputRef}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleLogoUpload(file);
              }}
              className="hidden"
              accept="image/*"
            />
            <button
              onClick={() => logoInputRef.current?.click()}
              disabled={uploadingLogo}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all font-medium disabled:opacity-50"
            >
              {uploadingLogo ? 'Subiendo...' : 'Cambiar Logo'}
            </button>
          </div>
        </div>

        {/* General Settings */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Configuración General</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Ajusta la app</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nombre de la Aplicación
              </label>
              <input
                type="text"
                value={settings.app_name}
                onChange={(e) => setSettings({ ...settings, app_name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Tema
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setSettings({ ...settings, theme: 'light' })}
                  className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all ${
                    settings.theme === 'light'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <Sun className="w-5 h-5" />
                  <span className="font-medium">Claro</span>
                </button>
                <button
                  onClick={() => setSettings({ ...settings, theme: 'dark' })}
                  className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-xl border-2 transition-all ${
                    settings.theme === 'dark'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <Moon className="w-5 h-5" />
                  <span className="font-medium">Oscuro</span>
                </button>
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all font-medium disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Vista Previa</h2>
        <div className="flex items-center space-x-4 p-6 bg-gray-50 dark:bg-gray-900 rounded-xl">
          {settings.app_logo_url ? (
            <img 
              src={settings.app_logo_url} 
              alt={settings.app_name}
              className="w-16 h-16 rounded-xl object-cover"
            />
          ) : (
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Settings className="w-8 h-8 text-white" />
            </div>
          )}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{settings.app_name}</h3>
            <p className="text-gray-600 dark:text-gray-400">Sistema de Gestión de Capacitaciones</p>
          </div>
        </div>
      </div>
    </div>
  );
}
