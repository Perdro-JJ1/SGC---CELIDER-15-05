import { useEffect, useState, useRef } from "react";
import { FileText, Plus, Trash2, Calendar, Upload } from "lucide-react";

type Evaluation = {
  id: number;
  event_name: string;
  event_date: string;
  rating: string | null;
  report_url: string | null;
  created_at: string;
};

type Volunteer = {
  id: number;
  name: string;
  unique_code: string;
};

export default function EvaluationsPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const [newEvaluation, setNewEvaluation] = useState({
    eventName: '',
    eventDate: '',
    rating: '',
    boardVolunteers: [] as number[],
    controlVolunteers: [] as number[],
  });

  useEffect(() => {
    loadEvaluations();
    loadVolunteers();
  }, []);

  const loadEvaluations = async () => {
    const response = await fetch('/api/evaluations');
    const data = await response.json();
    setEvaluations(data);
  };

  const loadVolunteers = async () => {
    const response = await fetch('/api/volunteers');
    const data = await response.json();
    setVolunteers(data.filter((v: any) => v.is_active));
  };

  const handleAddEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvaluation),
      });

      setNewEvaluation({
        eventName: '',
        eventDate: '',
        rating: '',
        boardVolunteers: [],
        controlVolunteers: [],
      });
      setShowAddModal(false);
      loadEvaluations();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar esta evaluación?')) return;

    await fetch(`/api/evaluations/${id}`, { method: 'DELETE' });
    loadEvaluations();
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
        loadEvaluations();
      }
    } finally {
      setUploadingId(null);
    }
  };

  const handleRatingChange = async (id: number, rating: string) => {
    await fetch(`/api/evaluations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating }),
    });

    loadEvaluations();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Evaluaciones</h1>
          <p className="text-gray-600">Gestión de evaluaciones de eventos</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Nueva Evaluación</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Evento</th>
                <th className="px-6 py-4 text-left font-semibold">Fecha</th>
                <th className="px-6 py-4 text-left font-semibold">Calificación</th>
                <th className="px-6 py-4 text-left font-semibold">Informe</th>
                <th className="px-6 py-4 text-left font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {evaluations.map((evaluation) => (
                <tr key={evaluation.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="font-semibold text-gray-900">{evaluation.event_name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 text-gray-700">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(evaluation.event_date).toLocaleDateString('es-ES')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={evaluation.rating || ''}
                      onChange={(e) => handleRatingChange(evaluation.id, e.target.value)}
                      className={`px-3 py-1 rounded-lg font-medium text-sm ${
                        evaluation.rating === 'excelente'
                          ? 'bg-green-100 text-green-800'
                          : evaluation.rating === 'regular'
                          ? 'bg-yellow-100 text-yellow-800'
                          : evaluation.rating === 'deficiente'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <option value="">Sin calificar</option>
                      <option value="deficiente">Deficiente</option>
                      <option value="regular">Regular</option>
                      <option value="excelente">Excelente</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {evaluation.report_url ? (
                        <a
                          href={evaluation.report_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline flex items-center space-x-1"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Ver informe</span>
                        </a>
                      ) : (
                        <span className="text-gray-400 text-sm">Sin informe</span>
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
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium disabled:opacity-50"
                      >
                        {uploadingId === evaluation.id ? 'Subiendo...' : 'Subir'}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDelete(evaluation.id)}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {evaluations.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No hay evaluaciones registradas
          </div>
        )}
      </div>

      {/* Add Evaluation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nueva Evaluación</h2>
            <form onSubmit={handleAddEvaluation} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Evento *
                  </label>
                  <input
                    type="text"
                    value={newEvaluation.eventName}
                    onChange={(e) =>
                      setNewEvaluation({ ...newEvaluation, eventName: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fecha *</label>
                  <input
                    type="date"
                    value={newEvaluation.eventDate}
                    onChange={(e) =>
                      setNewEvaluation({ ...newEvaluation, eventDate: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Calificación
                </label>
                <select
                  value={newEvaluation.rating}
                  onChange={(e) =>
                    setNewEvaluation({ ...newEvaluation, rating: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Seleccionar...</option>
                  <option value="deficiente">Deficiente</option>
                  <option value="regular">Regular</option>
                  <option value="excelente">Excelente</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voluntarios - Mesa Directiva
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-xl p-3">
                  {volunteers.map((volunteer) => (
                    <label key={volunteer.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newEvaluation.boardVolunteers.includes(volunteer.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewEvaluation({
                              ...newEvaluation,
                              boardVolunteers: [...newEvaluation.boardVolunteers, volunteer.id],
                            });
                          } else {
                            setNewEvaluation({
                              ...newEvaluation,
                              boardVolunteers: newEvaluation.boardVolunteers.filter(
                                (id) => id !== volunteer.id
                              ),
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">
                        {volunteer.name} ({volunteer.unique_code})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voluntarios - Evaluación y Control
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-xl p-3">
                  {volunteers.map((volunteer) => (
                    <label key={volunteer.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newEvaluation.controlVolunteers.includes(volunteer.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewEvaluation({
                              ...newEvaluation,
                              controlVolunteers: [...newEvaluation.controlVolunteers, volunteer.id],
                            });
                          } else {
                            setNewEvaluation({
                              ...newEvaluation,
                              controlVolunteers: newEvaluation.controlVolunteers.filter(
                                (id) => id !== volunteer.id
                              ),
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">
                        {volunteer.name} ({volunteer.unique_code})
                      </span>
                    </label>
                  ))}
                </div>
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
