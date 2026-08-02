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
    if (position === 1) return <Trophy className="w-6 h-6 text-brYellow" />;
    if (position === 2) return <Medal className="w-6 h-6 text-brRankingSilver" />;
    if (position === 3) return <Award className="w-6 h-6 text-brRankingBronze" />;
    return null;
  };

  const getRankBadge = (position: number) => {
    if (position === 1) return 'bg-brYellow/20 text-brYellowDark';
    if (position === 2) return 'bg-brRankingSilverBg text-brTextMain';
    if (position === 3) return 'bg-brRankingBronzeBg text-brRankingBronze';
    return 'bg-brNeutralBg text-brTextMuted';
  };

  const getRankRowBg = (position: number) => {
    if (position === 1) return 'bg-brYellow/10';
    if (position === 2) return 'bg-brRankingSilverBg';
    if (position === 3) return 'bg-brRankingBronzeBg';
    return 'hover:bg-brGreen100/30';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-brTextMain text-2xl font-bold mb-2">Ranking</h1>
        <p className="text-brTextMuted">Classificação geral por pontuação</p>
      </div>

      <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder">
        {/* Search */}
        <div className="p-4 border-b border-brBorder">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-brTextMuted w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar pessoa no ranking..."
              className="w-full pl-10 pr-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
            />
          </div>
        </div>

        {/* Ranking Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-brBorder bg-brBlueLight">
                <th className="text-left px-6 py-3 text-brTextMain font-semibold w-20">Pos.</th>
                <th className="text-left px-6 py-3 text-brTextMain font-semibold">Nome</th>
                <th className="text-center px-6 py-3 text-brTextMain font-semibold">Atividades</th>
                <th className="text-right px-6 py-3 text-brTextMain font-semibold">Pontos</th>
              </tr>
            </thead>
            <tbody>
              {filteredRanking.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-brTextMuted">
                    {search ? 'Nenhuma pessoa encontrada' : 'Nenhum dado disponível'}
                  </td>
                </tr>
              ) : (
                filteredRanking.map((person, index) => {
                  const position = ranking.findIndex(p => p.id === person.id) + 1;
                  
                  return (
                    <tr
                      key={person.id}
                      className={`border-b border-brBorder/50 ${getRankRowBg(position)} transition-colors`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getRankIcon(position)}
                          <span
                            className={`px-3 py-1 rounded-full font-bold text-sm ${getRankBadge(position)}`}
                          >
                            {position}º
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-brTextMain font-medium">{person.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-brTextMuted">{person.recordCount}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-brGreen font-bold text-lg">{person.totalPoints}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredRanking.length > 0 && (
          <div className="px-6 py-3 border-t border-brBorder bg-brBlueLight/50 text-brTextMuted">
            Total: {filteredRanking.length} {filteredRanking.length === 1 ? 'pessoa' : 'pessoas'}
          </div>
        )}
      </div>
    </div>
  );
}
