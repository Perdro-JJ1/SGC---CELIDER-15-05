import { useEffect, useState, useRef } from "react";
import { LogOut, ClipboardList, FileText, User } from "lucide-react";
import VolunteerProfile from "./VolunteerProfile";

type UserType = {
  id: number;
  name?: string;
  role: string;
};

type AppSettings = {
  app_name: string;
  app_logo_url: string | null;
  theme: string;
};

type Workshop = {
  id: number;
  center_name: string;
  title: string;
  description: string | null;
  workshop_date: string;
  status: string;
};

type Evaluation = {
  id: number;
  event_name: string;
  event_date: string;
  rating: string | null;
  report_url: string | null;
};

export default function VolunteerView({ 
  user, 
  onLogout, 
  appSettings 
}: { 
  user: UserType; 
  onLogout: () => void;
  appSettings: AppSettings;
}) {
  const [activeTab, setActiveTab] = useState<'workshops' | 'evaluations' | 'profile'>('profile');
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [workshopsRes, evaluationsRes] = await Promise.all([
      fetch('/api/workshops'),
      fetch('/api/evaluations'),
    ]);

    const workshopsData = await workshopsRes.json();
    const evaluationsData = await evaluationsRes.json();

    setWorkshops(workshopsData);
    setEvaluations(evaluationsData);
  };

  const handleFileUpload = async (evaluationId: number, file: File) => {
    setUploadingId(evaluationId);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'evaluations');
      formData.append('id', evaluationId.toString());

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        loadData();
      }
    } finally {
      setUploadingId(null);
    }
  };

  const tabs = [
    { id: 'profile' as const, icon: User, label: 'Mi Perfil' },
    { id: 'workshops' as const, icon: ClipboardList, label: 'Capacitaciones' },
    { id: 'evaluations' as const, icon: FileText, label: 'Evaluaciones' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {appSettings.app_logo_url ? (
                <img 
                  src={appSettings.app_logo_url} 
                  alt={appSettings.app_name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {user.name}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Vista de Voluntario</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'profile' && <VolunteerProfile userId={user.id} />}
        
        {activeTab === 'workshops' && (
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Capacitaciones</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Talleres programados</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workshops.map((workshop) => (
                <div key={workshop.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{workshop.title}</h3>
                    <span
                      className={`px-3 py-1 rounded-lg text-xs font-medium ${
                        workshop.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                      }`}
                    >
                      {workshop.status === 'completed' ? 'Completado' : 'Esperando'}
                    </span>
                  </div>
                  {workshop.description && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{workshop.description}</p>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <div className="text-gray-500 dark:text-gray-400">{workshop.center_name}</div>
                    <div className="text-gray-700 dark:text-gray-300">
                      {new Date(workshop.workshop_date).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {workshops.length === 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                No hay capacitaciones registradas
              </div>
            )}
          </div>
        )}

        {activeTab === 'evaluations' && (
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Evaluaciones</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Eventos evaluados - Puedes subir informes aquí</p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-purple-600 to-pink-600">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-white">Evento</th>
                      <th className="px-6 py-4 text-left font-semibold text-white">Fecha</th>
                      <th className="px-6 py-4 text-left font-semibold text-white">Calificación</th>
                      <th className="px-6 py-4 text-left font-semibold text-white">Informe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {evaluations.map((evaluation) => (
                      <tr key={evaluation.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-900 dark:text-white">{evaluation.event_name}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-gray-700 dark:text-gray-300">
                            {new Date(evaluation.event_date).toLocaleDateString('es-ES')}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {evaluation.rating ? (
                            <span
                              className={`px-3 py-1 rounded-lg font-medium text-sm ${
                                evaluation.rating === 'excelente'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                  : evaluation.rating === 'regular'
                                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                              }`}
                            >
                              {evaluation.rating.charAt(0).toUpperCase() + evaluation.rating.slice(1)}
                            </span>
                          ) : (
                            <span className="text-gray-400">Sin calificar</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            {evaluation.report_url && (
                              <a
                                href={evaluation.report_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-600 dark:text-purple-400 hover:underline text-sm"
                              >
                                Ver informe
                              </a>
                            )}
                            <input
                              type="file"
                              ref={(el) => { fileInputRefs.current[evaluation.id] = el; }}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileUpload(evaluation.id, file);
                              }}
                              className="hidden"
                              accept=".pdf,.doc,.docx"
                            />
                            <button
                              onClick={() => fileInputRefs.current[evaluation.id]?.click()}
                              disabled={uploadingId === evaluation.id}
                              className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors text-sm font-medium disabled:opacity-50"
                            >
                              {uploadingId === evaluation.id ? 'Subiendo...' : 'Subir'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {evaluations.length === 0 && (
                <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                  No hay evaluaciones registradas
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
