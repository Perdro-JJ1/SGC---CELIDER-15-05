import { X, Calendar, MapPin, Users as UsersIcon } from "lucide-react";
import { useEffect, useState } from "react";

type Workshop = {
  id: number;
  title: string;
  description: string | null;
  workshop_date: string;
  status: string;
  center_name: string;
  address: string | null;
  contact_person: string | null;
  phone: string | null;
  volunteers: Array<{
    id: number;
    name: string;
    logo_url: string | null;
  }>;
};

export default function WorkshopDetailsModal({
  workshopId,
  onClose,
}: {
  workshopId: number;
  onClose: () => void;
}) {
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkshop();
  }, [workshopId]);

  const loadWorkshop = async () => {
    try {
      const response = await fetch(`/api/workshops/${workshopId}`);
      const data = await response.json();
      setWorkshop(data);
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

  if (!workshop) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {workshop.title}
            </h2>
            <div className="flex items-center space-x-2">
              <span
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  workshop.status === 'completed'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}
              >
                {workshop.status === 'completed' ? 'Completada' : 'Esperando'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {workshop.description && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Descripción
            </h3>
            <p className="text-gray-600 dark:text-gray-400">{workshop.description}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Fecha</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {new Date(workshop.workshop_date).toLocaleDateString('es-ES', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Centro Educativo</p>
                <p className="font-semibold text-gray-900 dark:text-white">{workshop.center_name}</p>
              </div>
            </div>
          </div>
        </div>

        {(workshop.address || workshop.contact_person || workshop.phone) && (
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Información del Centro
            </h3>
            {workshop.address && (
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-medium">Dirección:</span> {workshop.address}
              </p>
            )}
            {workshop.contact_person && (
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                <span className="font-medium">Contacto:</span> {workshop.contact_person}
              </p>
            )}
            {workshop.phone && (
              <p className="text-gray-600 dark:text-gray-400">
                <span className="font-medium">Teléfono:</span> {workshop.phone}
              </p>
            )}
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
            <UsersIcon className="w-5 h-5" />
            <span>Voluntarios Asignados ({workshop.volunteers.length})</span>
          </h3>
          
          {workshop.volunteers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {workshop.volunteers.map((volunteer) => (
                <div
                  key={volunteer.id}
                  className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-900 rounded-xl p-3"
                >
                  {volunteer.logo_url ? (
                    <img
                      src={volunteer.logo_url}
                      alt={volunteer.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {volunteer.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <span className="font-medium text-gray-900 dark:text-white">
                    {volunteer.name}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No hay voluntarios asignados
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
