import { X, MapPin, Phone, User, Calendar, CheckCircle, Clock } from "lucide-react";
import { useEffect, useState } from "react";

type Center = {
  id: number;
  name: string;
  address: string | null;
  contact_person: string | null;
  phone: string | null;
  logo_url: string | null;
  workshops: Array<{
    id: number;
    title: string;
    workshop_date: string;
    status: string;
  }>;
};

export default function CenterDetailsModal({
  centerId,
  onClose,
}: {
  centerId: number;
  onClose: () => void;
}) {
  const [center, setCenter] = useState<Center | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCenter();
  }, [centerId]);

  const loadCenter = async () => {
    try {
      const response = await fetch(`/api/centers/${centerId}`);
      const data = await response.json();
      setCenter(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8">
          <div className="text-gray-600 dark:text-gray-400">Cargando...</div>
        </div>
      </div>
    );
  }

  if (!center) return null;

  const completedCount = center.workshops.filter(w => w.status === 'completed').length;
  const pendingCount = center.workshops.filter(w => w.status !== 'completed').length;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4 flex-1">
            {center.logo_url ? (
              <img
                src={center.logo_url}
                alt={center.name}
                className="w-20 h-20 rounded-2xl object-cover shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-3xl font-bold text-white">
                  {center.name.charAt(0)}
                </span>
              </div>
            )}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {center.name}
              </h2>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {center.workshops.length} capacitaciones
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Completadas</span>
            </div>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              {completedCount}
            </p>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Pendientes</span>
            </div>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
              {pendingCount}
            </p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Total</span>
            </div>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {center.workshops.length}
            </p>
          </div>
        </div>

        {(center.address || center.contact_person || center.phone) && (
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Información de Contacto
            </h3>
            {center.address && (
              <div className="flex items-start space-x-3 mb-2">
                <MapPin className="w-5 h-5 text-gray-500 dark:text-gray-400 mt-0.5" />
                <p className="text-gray-600 dark:text-gray-400">{center.address}</p>
              </div>
            )}
            {center.contact_person && (
              <div className="flex items-center space-x-3 mb-2">
                <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400">{center.contact_person}</p>
              </div>
            )}
            {center.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                <p className="text-gray-600 dark:text-gray-400">{center.phone}</p>
              </div>
            )}
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Capacitaciones
          </h3>

          {center.workshops.length > 0 ? (
            <div className="space-y-3">
              {center.workshops.map((workshop) => (
                <div
                  key={workshop.id}
                  className="flex items-center justify-between bg-gray-50 dark:bg-gray-900 rounded-xl p-4"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {workshop.title}
                    </h4>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(workshop.workshop_date).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      workshop.status === 'completed'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                    }`}
                  >
                    {workshop.status === 'completed' ? 'Completada' : 'Pendiente'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No hay capacitaciones registradas
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all font-medium"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
