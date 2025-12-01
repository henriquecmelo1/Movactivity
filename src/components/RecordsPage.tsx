import { useState, useMemo, useEffect } from 'react';
import { Search, Calendar, Trash2 } from 'lucide-react';
// import { useApp } from './AppContext';
import { createPeopleService } from './../services/peopleService'
import { createActivitiesService } from './../services/activitiesService'
import { createRecordsService } from './../services/recordsService'
import { Person } from '../models';

export default function RecordsPage() {
  // const { people, activities, records, deleteRecord } = useApp();
  const peopleService = createPeopleService();
  const activitiesService = createActivitiesService();
  const recordsService = createRecordsService();
  const [search, setSearch] = useState('');

  const [people, setPeople] = useState<Person[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);

  function loadData() {
    Promise.all([
      peopleService.list(),
      activitiesService.list(),
      recordsService.list(),
    ]).then(([peopleData, activitiesData, recordsData]) => {
      setPeople(peopleData);
      setActivities(activitiesData);
      setRecords(recordsData);
    });
  }

  useEffect(() => {
    loadData();
  }, []);

  const recordsWithDetails = useMemo(() => {
    return records
      .map(record => {
        const person = people.find(p => p.id === record.personId);
        const activity = activities.find(a => a.id === record.activityId);
        
        return {
          ...record,
          personName: person?.name || 'Pessoa removida',
          activityName: activity?.activity || 'Atividade removida',
          points: activity?.points || 0,
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [records, people, activities]);

  const filteredRecords = recordsWithDetails.filter(record =>
    record.personName.toLowerCase().includes(search.toLowerCase()) ||
    record.activityName.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string, personName: string, activityName: string) => {
    if (confirm(`Deseja realmente excluir o registro de "${activityName}" para "${personName}"?`)) {
      recordsService.remove(id).then(() => {
        setRecords((cur) => cur.filter((r) => r.id !== id));
      }).catch((err) => {
        console.error('Erro ao excluir registro:', err);
        alert('Erro ao excluir registro');
      });
    }
  };

  const formatDateTime = (dateString: string) => {
    console.log(dateString)
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-slate-900 mb-2">Registros de Atividades</h1>
        <p className="text-slate-600">Histórico completo de todas as atividades registradas</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        {/* Search */}
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por pessoa ou atividade..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-6 py-3 text-slate-700">Data/Hora</th>
                <th className="text-left px-6 py-3 text-slate-700">Pessoa</th>
                <th className="text-left px-6 py-3 text-slate-700">Atividade</th>
                <th className="text-right px-6 py-3 text-slate-700">Pontos</th>
                <th className="text-right px-6 py-3 text-slate-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    {search ? 'Nenhum registro encontrado' : 'Nenhuma atividade registrada ainda'}
                  </td>
                </tr>
              ) : (
                filteredRecords.map(record => (
                  <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {formatDateTime(record.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-900">{record.personName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-900">{record.activityName}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className=
                      {`inline-block px-3 py-1 rounded-full ${record.points > 0? 'bg-green-100 text-green-700': record.points < 0? 'bg-red-50 text-red-700': 'bg-slate-100 text-slate-700'}`}>
                        {record.points > 0 ? `+${record.points} pts` : `${record.points} pts`}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end">
                        <button
                          onClick={() => handleDelete(record.id, record.personName, record.activityName)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Excluir registro"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredRecords.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-slate-600">
            Total: {filteredRecords.length} {filteredRecords.length === 1 ? 'registro' : 'registros'}
          </div>
        )}
      </div>
    </div>
  );
}
