import { useState, useEffect } from 'react';
import { Search, Edit2, Trash2, Plus } from 'lucide-react';
import { Activity } from '../models';
import { createActivitiesService } from '../services/activitiesService';

export default function ActivitiesPage() {
  const activitiesService = createActivitiesService();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState('');
  const [activity, setActivity] = useState('');
  const [points, setPoints] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState('');
  const [editingPoints, setEditingPoints] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const list = await activitiesService.list();
        setActivities(list || []);
      } catch (err) {
        console.error('Erro ao carregar atividades:', err);
      }
    };
    load();
  }, []);

  const filteredActivities = activities.filter((activity: Activity) =>
    activity.activity.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activity.trim() && points) {
      try {
        const a = await activitiesService.create(activity.trim(), parseInt(points));
        setActivities((cur) => [...cur, a]);
        setActivity('');
        setPoints('');
      } catch (err) {
        console.error('Erro ao adicionar atividade:', err);
        alert('Erro ao adicionar atividade');
      }
    }
  };

  const handleEdit = (id: string, currentActivity: string, currentPoints: number) => {
    setEditingId(id);
    setEditingActivity(currentActivity);
    setEditingPoints(currentPoints.toString());
  };

  const handleSaveEdit = async (id: string) => {
    if (editingActivity.trim() && editingPoints) {
      try {
        const updated = await activitiesService.update(id, editingActivity.trim(), parseInt(editingPoints));
        setActivities((cur) => cur.map((a) => (a.id === id ? updated : a)));
        setEditingId(null);
        setEditingActivity('');
        setEditingPoints('');
      } catch (err) {
        console.error('Erro ao atualizar atividade:', err);
        alert('Erro ao atualizar atividade');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingActivity('');
    setEditingPoints('');
  };

  const handleDelete = async (id: string, activityName: string) => {
    if (confirm(`Deseja realmente excluir "${activityName}"?`)) {
      try {
        await activitiesService.remove(id);
        setActivities((cur) => cur.filter((a) => a.id !== id));
      } catch (err) {
        console.error('Erro ao excluir atividade:', err);
        alert('Erro ao excluir atividade');
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-brTextMain text-2xl font-bold mb-2">Cadastro de Atividades</h1>
        <p className="text-brTextMuted">Gerencie as atividades e suas pontuações</p>
      </div>

      {/* Form */}
      <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6 mb-6">
        <form onSubmit={handleSubmit} className="flex gap-4 flex-col sm:flex-row">
          <div className="flex-1">
            <input
              type="text"
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="Nome da atividade"
              className="w-full px-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
              required
            />
          </div>
          <div className="w-full sm:w-32">
            <input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="Pontos"
              className="w-full px-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-brBlue text-white px-6 py-2 rounded-lg hover:bg-brBlueDark transition-colors flex items-center gap-2 justify-center font-semibold"
          >
            <Plus className="w-5 h-5" />
            Adicionar
          </button>
        </form>
      </div>

      {/* Search and List */}
      <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder">
        <div className="p-4 border-b border-brBorder">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-brTextMuted w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar atividade..."
              className="w-full pl-10 pr-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-brBorder bg-brBlueLight">
                <th className="text-left px-6 py-3 text-brTextMain font-semibold">Atividade</th>
                <th className="text-left px-6 py-3 text-brTextMain font-semibold">Pontos</th>
                <th className="text-right px-6 py-3 text-brTextMain font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-brTextMuted">
                    {search ? 'Nenhuma atividade encontrada' : 'Nenhuma atividade cadastrada'}
                  </td>
                </tr>
              ) : (
                filteredActivities.map((activity) => (
                  <tr key={activity.id} className="border-b border-brBorder/50 hover:bg-brBlueLight/50 transition-colors">
                    <td className="px-6 py-4">
                      {editingId === activity.id ? (
                        <input
                          type="text"
                          value={editingActivity}
                          onChange={(e) => setEditingActivity(e.target.value)}
                          className="px-3 py-1 border border-brBorder rounded focus:outline-none focus:ring-2 focus:ring-brGreen"
                          autoFocus
                        />
                      ) : (
                        <span className="text-brTextMain">{activity.activity}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === activity.id ? (
                        <input
                          type="number"
                          value={editingPoints}
                          onChange={(e) => setEditingPoints(e.target.value)}
                          className="w-24 px-3 py-1 border border-brBorder rounded focus:outline-none focus:ring-2 focus:ring-brGreen"
                        />
                      ) : (
                        <span className="inline-block px-3 py-1 bg-brYellow/20 text-brTextMain rounded-full font-semibold">{activity.points} pts</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === activity.id ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(activity.id)}
                              className="px-3 py-1 bg-brGreen text-white rounded hover:bg-brGreenDark transition-colors"
                            >
                              Salvar
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="px-3 py-1 bg-brNeutralBg text-brTextMain rounded hover:bg-brNeutralHover transition-colors"
                            >
                              Cancelar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(activity.id, activity.activity, activity.points)}
                              className="p-2 text-brBlue hover:bg-brBlueLight rounded transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(activity.id, activity.activity)}
                              className="p-2 text-brDangerText hover:bg-brDangerBg rounded transition-colors"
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
          <div className="px-6 py-3 border-t border-brBorder bg-brBlueLight/50 text-brTextMuted">
            Total: {filteredActivities.length} {filteredActivities.length === 1 ? 'atividade' : 'atividades'}
          </div>
        )}
      </div>
    </div>
  );
}
