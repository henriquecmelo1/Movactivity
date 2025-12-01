import { useState, useMemo, useEffect } from 'react';
import { Search, Trophy, Medal, Award } from 'lucide-react';
import { createPeopleService } from '../services/peopleService';
import { createActivitiesService } from '../services/activitiesService';
import { createRecordsService } from '../services/recordsService';

export default function RankingPage() {
  const peopleService = createPeopleService();
  const activitiesService = createActivitiesService();
  const recordsService = createRecordsService();

  const [people, setPeople] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [p, a, r] = await Promise.all([
          peopleService.list(),
          activitiesService.list(),
          recordsService.list(),
        ]);
        setPeople(p || []);
        setActivities(a || []);
        setRecords(r || []);
      } catch (err) {
        console.error('Erro ao carregar ranking:', err);
      }
    };
    load();
  }, []);

  const ranking = useMemo(() => {
    const peopleWithPoints = people.map(person => {
      const personRecords = records.filter(r => r.personId === person.id);
      const totalPoints = personRecords.reduce((sum, record) => {
        const activity = activities.find(a => a.id === record.activityId);
        return sum + (activity?.points || 0);
      }, 0);

      return {
        ...person,
        totalPoints,
        recordCount: personRecords.length,
      };
    });

    return peopleWithPoints.sort((a, b) => b.totalPoints - a.totalPoints);
  }, [people, activities, records]);

  const filteredRanking = ranking.filter(person =>
    person.name.toLowerCase().includes(search.toLowerCase())
  );

  const getRankIcon = (position: number) => {
    if (position === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (position === 2) return <Medal className="w-6 h-6 text-slate-400" />;
    if (position === 3) return <Award className="w-6 h-6 text-amber-600" />;
    return null;
  };

  const getRankBadge = (position: number) => {
    if (position === 1) return 'bg-yellow-100 text-yellow-700';
    if (position === 2) return 'bg-slate-100 text-slate-700';
    if (position === 3) return 'bg-amber-100 text-amber-700';
    return 'bg-slate-50 text-slate-600';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-slate-900 mb-2">Ranking</h1>
        <p className="text-slate-600">Classificação geral por pontuação</p>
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
              placeholder="Buscar pessoa no ranking..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Ranking Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-6 py-3 text-slate-700 w-20">Pos.</th>
                <th className="text-left px-6 py-3 text-slate-700">Nome</th>
                <th className="text-center px-6 py-3 text-slate-700">Atividades</th>
                <th className="text-right px-6 py-3 text-slate-700">Pontos</th>
              </tr>
            </thead>
            <tbody>
              {filteredRanking.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    {search ? 'Nenhuma pessoa encontrada' : 'Nenhum dado disponível'}
                  </td>
                </tr>
              ) : (
                filteredRanking.map((person, index) => {
                  const position = ranking.findIndex(p => p.id === person.id) + 1;
                  
                  return (
                    <tr
                      key={person.id}
                      className={`border-b border-slate-100 ${
                        position <= 3 ? 'bg-slate-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getRankIcon(position)}
                          <span
                            className={`px-3 py-1 rounded-full ${getRankBadge(position)}`}
                          >
                            {position}º
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-900">{person.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-slate-600">{person.recordCount}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-slate-900">{person.totalPoints}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredRanking.length > 0 && (
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 text-slate-600">
            Total: {filteredRanking.length} {filteredRanking.length === 1 ? 'pessoa' : 'pessoas'}
          </div>
        )}
      </div>
    </div>
  );
}
