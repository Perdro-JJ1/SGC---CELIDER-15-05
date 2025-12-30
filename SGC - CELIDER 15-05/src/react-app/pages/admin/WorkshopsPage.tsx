import { useEffect, useState } from "react";
import { ClipboardList, Calendar, MapPin, Trash2, Eye } from "lucide-react";
import WorkshopDetailsModal from "../../components/WorkshopDetailsModal";

type Workshop = {
  id: number;
  center_id: number;
  center_name: string;
  title: string;
  description: string | null;
  workshop_date: string;
  status: string;
  created_at: string;
};

export default function WorkshopsPage() {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<number | null>(null);

  useEffect(() => {
    loadWorkshops();
  }, []);

  const loadWorkshops = async () => {
    const response = await fetch('/api/workshops');
    const data = await response.json();
    setWorkshops(data);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta capacitación?')) return;

    await fetch(`/api/workshops/${id}`, { method: 'DELETE' });
    loadWorkshops();
  };

  const handleStatusChange = async (id: number, status: string) => {
    await fetch(`/api/workshops/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

    loadWorkshops();
  };

  const sortedWorkshops = [...workshops].sort((a, b) => {
    return new Date(a.workshop_date).getTime() - new Date(b.workshop_date).getTime();
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Capacitaciones</h1>
        <p className="text-gray-600">Todas las capacitaciones ordenadas por fecha</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Título</th>
                <th className="px-6 py-4 text-left font-semibold">Centro</th>
                <th className="px-6 py-4 text-left font-semibold">Fecha</th>
                <th className="px-6 py-4 text-left font-semibold">Estado</th>
                <th className="px-6 py-4 text-left font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {sortedWorkshops.map((workshop) => (
                <tr key={workshop.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <ClipboardList className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">{workshop.title}</div>
                        {workshop.description && (
                          <div className="text-sm text-gray-500 dark:text-gray-400">{workshop.description}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                      <MapPin className="w-4 h-4" />
                      <span>{workshop.center_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 text-gray-700 dark:text-gray-300">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(workshop.workshop_date).toLocaleDateString('es-ES')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={workshop.status}
                      onChange={(e) => handleStatusChange(workshop.id, e.target.value)}
                      className={`px-4 py-2 rounded-lg font-medium text-sm ${
                        workshop.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                      }`}
                    >
                      <option value="waiting">Esperando</option>
                      <option value="completed">Completado</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedWorkshopId(workshop.id)}
                        className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 p-2 rounded-lg transition-colors"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(workshop.id)}
                        className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {workshops.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No hay capacitaciones registradas
          </div>
        )}
      </div>

      {selectedWorkshopId && (
        <WorkshopDetailsModal
          workshopId={selectedWorkshopId}
          onClose={() => setSelectedWorkshopId(null)}
        />
      )}
    </div>
  );
}
