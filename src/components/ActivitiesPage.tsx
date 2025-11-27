import { useState } from 'react';
import { Search, Edit2, Trash2, Plus } from 'lucide-react';
import { useApp } from './AppContext';

export default function ActivitiesPage() {
  const { activities, addActivity, updateActivity, deleteActivity } = useApp();
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [points, setPoints] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingPoints, setEditingPoints] = useState('');

  const filteredActivities = activities.filter(activity =>
    activity.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && points) {
      addActivity(name.trim(), parseInt(points));
      setName('');
      setPoints('');
    }
  };

  const handleEdit = (id: string, currentName: string, currentPoints: number) => {
    setEditingId(id);
    setEditingName(currentName);
    setEditingPoints(currentPoints.toString());
  };

  const handleSaveEdit = (id: string) => {
    if (editingName.trim() && editingPoints) {
      updateActivity(id, editingName.trim(), parseInt(editingPoints));
      setEditingId(null);
      setEditingName('');
      setEditingPoints('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
    setEditingPoints('');
  };

  const handleDelete = (id: string, activityName: string) => {
    if (confirm(`Deseja realmente excluir "${activityName}"?`)) {
      deleteActivity(id);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-slate-900 mb-2">Cadastro de Atividades</h1>
        <p className="text-slate-600">Gerencie as atividades e suas pontuações</p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 mb-6">
        <form onSubmit={handleSubmit} className="flex gap-4 flex-col sm:flex-row">
          <div className="flex-1">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome da atividade"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            />
          </div>
          <div className="w-full sm:w-32">
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="Pontos"
              min="1"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 text-white px-6 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 justify-center"
          >
            <Plus className="w-5 h-5" />
            Adicionar
          </button>
        </form>
      </div>

      {/* Search and List */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar atividade..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-6 py-3 text-slate-700">Atividade</th>
                <th className="text-left px-6 py-3 text-slate-700">Pontos</th>
                <th className="text-right px-6 py-3 text-slate-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                    {search ? 'Nenhuma atividade encontrada' : 'Nenhuma atividade cadastrada'}
                  </td>
                </tr>
              ) : (
                filteredActivities.map((activity) => (
                  <tr key={activity.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      {editingId === activity.id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="px-3 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-slate-900"
                          autoFocus
                        />
                      ) : (
                        <span className="text-slate-900">{activity.name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === activity.id ? (
                        <input
                          type="number"
                          value={editingPoints}
                          onChange={(e) => setEditingPoints(e.target.value)}
                          min="1"
                          className="w-24 px-3 py-1 border border-slate-300 rounded focus:outline-none focus:ring-2 focus:ring-slate-900"
                        />
                      ) : (
                        <span className="text-slate-900">{activity.points}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === activity.id ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(activity.id)}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                            >
                              Salvar
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="px-3 py-1 bg-slate-300 text-slate-700 rounded hover:bg-slate-400 transition-colors"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(activity.id, activity.name, activity.points)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(activity.id, activity.name)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredActivities.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-slate-600">
            Total: {filteredActivities.length} {filteredActivities.length === 1 ? 'atividade' : 'atividades'}
          </div>
        )}
      </div>
    </div>
  );
}
