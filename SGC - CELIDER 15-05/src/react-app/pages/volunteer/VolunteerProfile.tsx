import { useEffect, useState } from "react";
import { Trophy, Star, Calendar, CheckCircle, Clock } from "lucide-react";

type VolunteerStats = {
  volunteer: {
    name: string;
    unique_code: string;
    points: number;
    logo_url: string | null;
  };
  completedCount: number;
  workshops: Array<{
    id: number;
    title: string;
    center_name: string;
    workshop_date: string;
    status: string;
  }>;
};

export default function VolunteerProfile({ userId }: { userId: number }) {
  const [stats, setStats] = useState<VolunteerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [userId]);

  const loadStats = async () => {
    try {
      const response = await fetch(`/api/volunteers/${userId}/stats`);
      const data = await response.json();
      setStats(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500 dark:text-gray-400">Cargando...</div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
        <div className="flex items-start space-x-6">
          {stats.volunteer.logo_url ? (
            <img 
              src={stats.volunteer.logo_url} 
              alt={stats.volunteer.name}
              className="w-24 h-24 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl font-bold text-white">
                {stats.volunteer.name.charAt(0)}
              </span>
            </div>
          )}
          
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {stats.volunteer.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Código: {stats.volunteer.unique_code}
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-4 text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <Trophy className="w-5 h-5" />
                  <span className="text-sm font-medium">Puntos Totales</span>
                </div>
                <p className="text-3xl font-bold">{stats.volunteer.points}</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl p-4 text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <Star className="w-5 h-5" />
                  <span className="text-sm font-medium">Capacitaciones Completadas</span>
                </div>
                <p className="text-3xl font-bold">{stats.completedCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Workshops History */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Historial de Capacitaciones
        </h3>
        
        <div className="space-y-3">
          {stats.workshops.map((workshop) => (
            <div 
              key={workshop.id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start space-x-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  workshop.status === 'completed'
                    ? 'bg-green-100 dark:bg-green-900/30'
                    : 'bg-yellow-100 dark:bg-yellow-900/30'
                }`}>
                  {workshop.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  )}
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {workshop.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {workshop.center_name}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    {new Date(workshop.workshop_date).toLocaleDateString('es-ES')}
                  </span>
                </div>
                
                <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  workshop.status === 'completed'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}>
                  {workshop.status === 'completed' ? 'Completada' : 'Pendiente'}
                </span>
              </div>
            </div>
          ))}
          
          {stats.workshops.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No hay capacitaciones registradas
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
