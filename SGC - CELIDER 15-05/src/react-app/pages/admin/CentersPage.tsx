import { useEffect, useState, useRef } from "react";
import { School, Plus, Trash2, MapPin, Phone, User, Image, Eye } from "lucide-react";
import CenterDetailsModal from "../../components/CenterDetailsModal";

type Center = {
  id: number;
  name: string;
  address: string | null;
  contact_person: string | null;
  phone: string | null;
  logo_url: string | null;
  created_at: string;
};

type Workshop = {
  id: number;
  center_id: number;
  title: string;
  description: string | null;
  workshop_date: string;
  status: string;
};

export default function CentersPage() {
  const [centers, setCenters] = useState<Center[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<Center | null>(null);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [showAddCenter, setShowAddCenter] = useState(false);
  const [showAddWorkshop, setShowAddWorkshop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [viewingCenterId, setViewingCenterId] = useState<number | null>(null);
  const logoInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const [newCenter, setNewCenter] = useState({
    name: '',
    address: '',
    contactPerson: '',
    phone: '',
  });

  const [newWorkshop, setNewWorkshop] = useState({
    title: '',
    description: '',
    workshopDate: '',
    status: 'waiting',
    volunteerIds: [] as number[],
  });

  useEffect(() => {
    loadCenters();
    loadVolunteers();
  }, []);

  const loadCenters = async () => {
    const response = await fetch('/api/centers');
    const data = await response.json();
    setCenters(data);
  };

  const loadVolunteers = async () => {
    const response = await fetch('/api/volunteers');
    const data = await response.json();
    setVolunteers(data);
  };

  const loadWorkshops = async (centerId: number) => {
    const response = await fetch(`/api/workshops/center/${centerId}`);
    const data = await response.json();
    setWorkshops(data);
  };

  const handleAddCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await fetch('/api/centers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCenter),
      });

      setNewCenter({ name: '', address: '', contactPerson: '', phone: '' });
      setShowAddCenter(false);
      loadCenters();
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCenter = async (id: number) => {
    if (!confirm('¿Eliminar este centro educativo?')) return;

    await fetch(`/api/centers/${id}`, { method: 'DELETE' });
    loadCenters();
    if (selectedCenter?.id === id) {
      setSelectedCenter(null);
      setWorkshops([]);
    }
  };

  const handleLogoUpload = async (centerId: number, file: File) => {
    setUploadingId(centerId);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'centers');
      formData.append('id', centerId.toString());

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        loadCenters();
        if (selectedCenter?.id === centerId) {
          const updatedCenter = centers.find(c => c.id === centerId);
          if (updatedCenter) setSelectedCenter(updatedCenter);
        }
      }
    } finally {
      setUploadingId(null);
    }
  };

  const handleAddWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCenter) return;

    setLoading(true);

    try {
      await fetch('/api/workshops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newWorkshop,
          centerId: selectedCenter.id,
        }),
      });

      setNewWorkshop({
        title: '',
        description: '',
        workshopDate: '',
        status: 'waiting',
        volunteerIds: [],
      });
      setShowAddWorkshop(false);
      loadWorkshops(selectedCenter.id);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWorkshop = async (id: number) => {
    if (!confirm('¿Eliminar este taller?')) return;

    await fetch(`/api/workshops/${id}`, { method: 'DELETE' });
    if (selectedCenter) loadWorkshops(selectedCenter.id);
  };

  const handleStatusChange = async (id: number, status: string) => {
    await fetch(`/api/workshops/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

    if (selectedCenter) loadWorkshops(selectedCenter.id);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Centros Educativos</h1>
          <p className="text-gray-600 dark:text-gray-400">Gestiona centros y sus talleres</p>
        </div>
        <button
          onClick={() => setShowAddCenter(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo Centro</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Centers List */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Centros</h2>
          <div className="space-y-3">
            {centers.map((center) => (
              <div
                key={center.id}
                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  selectedCenter?.id === center.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
                onClick={() => {
                  setSelectedCenter(center);
                  loadWorkshops(center.id);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    {center.logo_url ? (
                      <img 
                        src={center.logo_url} 
                        alt={center.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <School className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{center.name}</h3>
                      {center.address && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <MapPin className="w-4 h-4" />
                          <span>{center.address}</span>
                        </div>
                      )}
                      {center.contact_person && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <User className="w-4 h-4" />
                          <span>{center.contact_person}</span>
                        </div>
                      )}
                      {center.phone && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Phone className="w-4 h-4" />
                          <span>{center.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2">
                        <input
                          type="file"
                          ref={(el) => { logoInputRefs.current[center.id] = el; }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleLogoUpload(center.id, file);
                          }}
                          className="hidden"
                          accept="image/*"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            logoInputRefs.current[center.id]?.click();
                          }}
                          disabled={uploadingId === center.id}
                          className="flex items-center space-x-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors text-xs font-medium disabled:opacity-50"
                        >
                          <Image className="w-3 h-3" />
                          <span>{uploadingId === center.id ? 'Subiendo...' : center.logo_url ? 'Cambiar logo' : 'Subir logo'}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingCenterId(center.id);
                          }}
                          className="flex items-center space-x-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors text-xs font-medium"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Ver más</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCenter(center.id);
                    }}
                    className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-colors ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workshops for Selected Center */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          {selectedCenter ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Talleres de {selectedCenter.name}
                </h2>
                <button
                  onClick={() => setShowAddWorkshop(true)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo Taller</span>
                </button>
              </div>

              <div className="space-y-3">
                {workshops.map((workshop) => (
                  <div key={workshop.id} className="p-4 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{workshop.title}</h3>
                      <button
                        onClick={() => handleDeleteWorkshop(workshop.id)}
                        className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-1 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {workshop.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{workshop.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">{workshop.workshop_date}</span>
                      <select
                        value={workshop.status}
                        onChange={(e) => handleStatusChange(workshop.id, e.target.value)}
                        className={`px-3 py-1 rounded-lg text-sm font-medium ${
                          workshop.status === 'completed'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                        }`}
                      >
                        <option value="waiting">Esperando</option>
                        <option value="completed">Completado</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-12">
              Selecciona un centro para ver sus talleres
            </div>
          )}
        </div>
      </div>

      {viewingCenterId && (
        <CenterDetailsModal
          centerId={viewingCenterId}
          onClose={() => setViewingCenterId(null)}
        />
      )}

      {/* Add Center Modal */}
      {showAddCenter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Nuevo Centro Educativo</h2>
            <form onSubmit={handleAddCenter} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre *</label>
                <input
                  type="text"
                  value={newCenter.name}
                  onChange={(e) => setNewCenter({ ...newCenter, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Dirección</label>
                <input
                  type="text"
                  value={newCenter.address}
                  onChange={(e) => setNewCenter({ ...newCenter, address: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Contacto</label>
                <input
                  type="text"
                  value={newCenter.contactPerson}
                  onChange={(e) => setNewCenter({ ...newCenter, contactPerson: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={newCenter.phone}
                  onChange={(e) => setNewCenter({ ...newCenter, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddCenter(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Workshop Modal */}
      {showAddWorkshop && selectedCenter && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Nuevo Taller</h2>
            <form onSubmit={handleAddWorkshop} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Título *</label>
                <input
                  type="text"
                  value={newWorkshop.title}
                  onChange={(e) => setNewWorkshop({ ...newWorkshop, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Descripción</label>
                <textarea
                  value={newWorkshop.description}
                  onChange={(e) => setNewWorkshop({ ...newWorkshop, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Fecha *</label>
                <input
                  type="date"
                  value={newWorkshop.workshopDate}
                  onChange={(e) => setNewWorkshop({ ...newWorkshop, workshopDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Voluntarios</label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-xl p-3 bg-gray-50 dark:bg-gray-900">
                  {volunteers.filter(v => v.is_active).map((volunteer) => (
                    <label key={volunteer.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newWorkshop.volunteerIds.includes(volunteer.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewWorkshop({
                              ...newWorkshop,
                              volunteerIds: [...newWorkshop.volunteerIds, volunteer.id],
                            });
                          } else {
                            setNewWorkshop({
                              ...newWorkshop,
                              volunteerIds: newWorkshop.volunteerIds.filter(id => id !== volunteer.id),
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm text-gray-900 dark:text-white">{volunteer.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddWorkshop(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
