import { useEffect, useState, useRef } from "react";
import { Users, Plus, Trophy, Star, Shield, Trash2, Image } from "lucide-react";

type Volunteer = {
  id: number;
  name: string;
  unique_code: string;
  email: string | null;
  phone: string | null;
  points: number;
  is_active: boolean;
  is_temp_admin: boolean;
  logo_url: string | null;
  completed_workshops: number;
  created_at: string;
};

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const logoInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const [newVolunteer, setNewVolunteer] = useState({
    name: '',
    uniqueCode: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    loadVolunteers();
  }, []);

  const loadVolunteers = async () => {
    const response = await fetch('/api/volunteers');
    const data = await response.json();
    setVolunteers(data);
  };

  const handleAddVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVolunteer),
      });

      setNewVolunteer({ name: '', uniqueCode: '', email: '', phone: '' });
      setShowAddModal(false);
      loadVolunteers();
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (volunteerId: number, file: File) => {
    setUploadingId(volunteerId);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'volunteers');
      formData.append('id', volunteerId.toString());

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        loadVolunteers();
      }
    } finally {
      setUploadingId(null);
    }
  };

  const handleToggleActive = async (id: number, isActive: boolean) => {
    await fetch(`/api/volunteers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    });

    loadVolunteers();
  };

  const handleToggleTempAdmin = async (id: number, isTempAdmin: boolean) => {
    await fetch(`/api/volunteers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isTempAdmin: !isTempAdmin }),
    });

    loadVolunteers();
  };

  const handleUpdatePoints = async (id: number, points: number) => {
    await fetch(`/api/volunteers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points }),
    });

    loadVolunteers();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este voluntario?')) return;

    await fetch(`/api/volunteers/${id}`, { method: 'DELETE' });
    loadVolunteers();
  };

  const getRankBadge = (index: number) => {
    if (index === 0) return { icon: '🥇', color: 'from-yellow-400 to-yellow-600' };
    if (index === 1) return { icon: '🥈', color: 'from-gray-400 to-gray-600' };
    if (index === 2) return { icon: '🥉', color: 'from-orange-400 to-orange-600' };
    return { icon: `#${index + 1}`, color: 'from-blue-400 to-blue-600' };
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Voluntarios</h1>
          <p className="text-gray-600">Sistema de ranking y gestión de voluntarios</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo Voluntario</span>
        </button>
      </div>

      {/* Ranking Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {volunteers.slice(0, 3).map((volunteer, index) => {
          const badge = getRankBadge(index);
          return (
            <div
              key={volunteer.id}
              className="bg-white rounded-2xl shadow-lg p-6 border-2 border-transparent hover:border-blue-300 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-16 h-16 bg-gradient-to-br ${badge.color} rounded-2xl flex items-center justify-center text-2xl shadow-lg`}>
                  {badge.icon}
                </div>
                <div className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="font-bold text-2xl text-gray-900">{volunteer.points}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 mb-3">
                {volunteer.logo_url ? (
                  <img 
                    src={volunteer.logo_url} 
                    alt={volunteer.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900">{volunteer.name}</h3>
                  <p className="text-gray-500 text-sm">{volunteer.unique_code}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 mb-3">
                <div className="flex items-center space-x-1 text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                  <Star className="w-4 h-4" />
                  <span className="text-xs font-semibold">{volunteer.completed_workshops} completadas</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-3">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-medium ${
                    volunteer.is_active
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                  }`}
                >
                  {volunteer.is_active ? 'Activo' : 'Inactivo'}
                </span>
                {volunteer.is_temp_admin && (
                  <div className="flex items-center space-x-1 text-purple-600 dark:text-purple-400">
                    <Shield className="w-4 h-4" />
                    <span className="text-xs font-medium">Admin</span>
                  </div>
                )}
              </div>

              <input
                type="file"
                ref={(el) => { logoInputRefs.current[volunteer.id] = el; }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLogoUpload(volunteer.id, file);
                }}
                className="hidden"
                accept="image/*"
              />
              <button
                onClick={() => logoInputRefs.current[volunteer.id]?.click()}
                disabled={uploadingId === volunteer.id}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium disabled:opacity-50"
              >
                <Image className="w-4 h-4" />
                <span>{uploadingId === volunteer.id ? 'Subiendo...' : volunteer.logo_url ? 'Cambiar foto' : 'Subir foto'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Full Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Rank</th>
                <th className="px-6 py-4 text-left font-semibold">Voluntario</th>
                <th className="px-6 py-4 text-left font-semibold">Capacitaciones</th>
                <th className="px-6 py-4 text-left font-semibold">Puntos</th>
                <th className="px-6 py-4 text-left font-semibold">Estado</th>
                <th className="px-6 py-4 text-left font-semibold">Permisos</th>
                <th className="px-6 py-4 text-left font-semibold">Foto</th>
                <th className="px-6 py-4 text-left font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {volunteers.map((volunteer, index) => {
                const badge = getRankBadge(index);
                return (
                  <tr key={volunteer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4">
                      <div className={`w-10 h-10 bg-gradient-to-br ${badge.color} rounded-lg flex items-center justify-center text-white font-bold shadow`}>
                        {badge.icon}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {volunteer.logo_url ? (
                          <img 
                            src={volunteer.logo_url} 
                            alt={volunteer.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                            <Users className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white">{volunteer.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">{volunteer.unique_code}</div>
                          {volunteer.email && (
                            <div className="text-xs text-gray-400 dark:text-gray-500">{volunteer.email}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-lg">
                          <Star className="w-4 h-4" />
                          <span className="font-semibold">{volunteer.completed_workshops}</span>
                        </div>
                        <span className="text-gray-500 dark:text-gray-400 text-sm">completadas</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          value={volunteer.points}
                          onChange={(e) =>
                            handleUpdatePoints(volunteer.id, parseInt(e.target.value) || 0)
                          }
                          className="w-20 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                        <Star className="w-4 h-4 text-yellow-500" />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleActive(volunteer.id, volunteer.is_active)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                          volunteer.is_active
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {volunteer.is_active ? 'Activo' : 'Inactivo'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleTempAdmin(volunteer.id, volunteer.is_temp_admin)}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                          volunteer.is_temp_admin
                            ? 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <Shield className="w-4 h-4" />
                        <span>{volunteer.is_temp_admin ? 'Admin Temporal' : 'Voluntario'}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="file"
                        ref={(el) => { logoInputRefs.current[volunteer.id + 1000] = el; }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleLogoUpload(volunteer.id, file);
                        }}
                        className="hidden"
                        accept="image/*"
                      />
                      <button
                        onClick={() => logoInputRefs.current[volunteer.id + 1000]?.click()}
                        disabled={uploadingId === volunteer.id}
                        className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-xs font-medium disabled:opacity-50"
                      >
                        <Image className="w-3 h-3" />
                        <span>{uploadingId === volunteer.id ? 'Subiendo...' : 'Subir'}</span>
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(volunteer.id)}
                        className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {volunteers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No hay voluntarios registrados
          </div>
        )}
      </div>

      {/* Add Volunteer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nuevo Voluntario</h2>
            <form onSubmit={handleAddVolunteer} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                <input
                  type="text"
                  value={newVolunteer.name}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código Único *
                </label>
                <input
                  type="text"
                  value={newVolunteer.uniqueCode}
                  onChange={(e) =>
                    setNewVolunteer({ ...newVolunteer, uniqueCode: e.target.value.toUpperCase() })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  placeholder="VOL001"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={newVolunteer.email}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                <input
                  type="tel"
                  value={newVolunteer.phone}
                  onChange={(e) => setNewVolunteer({ ...newVolunteer, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:shadow-lg font-medium"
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
