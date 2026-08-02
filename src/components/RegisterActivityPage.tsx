import { useState, useEffect } from 'react';
import { Search, Plus, X, CheckCircle } from 'lucide-react';
import { createPeopleService } from '../services/peopleService';
import { createActivitiesService } from '../services/activitiesService';
import { createRecordsService } from '../services/recordsService';
import type { Person } from '../models/person';
import type { Activity } from '../models/activity';
import type { ActivityRecord } from '../models/record';

export default function RegisterActivityPage() {
  const peopleService = createPeopleService();
  const activitiesService = createActivitiesService();
  const recordsService = createRecordsService();

  const [people, setPeople] = useState<Person[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [records, setRecords] = useState<ActivityRecord[]>([]);

  const [personSearch, setPersonSearch] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [selectedActivity, setSelectedActivity] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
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
        console.error('Erro ao carregar dados:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredPeople = people.filter((person: Person) =>
    person.name.toLowerCase().includes(personSearch.toLowerCase())
  );

  const handleSelectPerson = (person: Person) => {
    setSelectedPerson(person);
    setPersonSearch('');
  };

  const handleAddActivity = async () => {
    if (!selectedPerson || !selectedActivity) return;
    try {
      const record = await recordsService.create(selectedPerson.id, selectedActivity);
      setRecords((cur) => [...cur, record]);
      setSelectedActivity('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (err) {
      console.error('Erro ao registrar atividade:', err);
      alert('Erro ao registrar atividade');
    }
  };

  const handleClearPerson = () => {
    setSelectedPerson(null);
    setSelectedActivity('');
  };

  const getPersonRecords = () => {
    if (!selectedPerson) return [];

    return records
      .filter((r: ActivityRecord) => r.personId === selectedPerson.id)
      .map((record: ActivityRecord) => {
        const activity = activities.find((a: Activity) => a.id === record.activityId);
        return {
          ...record,
          activity: activity?.activity || 'Atividade removida',
          points: activity?.points || 0,
        };
      })
      .slice(-10)
      .reverse();
  };

  const personRecords = getPersonRecords();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-brTextMain text-2xl font-bold mb-2">Registrar Atividade</h1>
        <p className="text-brTextMuted">Adicione atividades realizadas pelas pessoas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Registration */}
        <div className="space-y-6">
          {/* Person Selection */}
          <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6">
            <h3 className="text-brTextMain font-bold mb-4">1. Selecionar Pessoa</h3>
            
            {selectedPerson ? (
              <div className="flex items-center justify-between bg-brGreen100 px-4 py-3 rounded-lg">
                <span className="text-brTextMain font-medium">{selectedPerson.name}</span>
                <button
                  onClick={handleClearPerson}
                  className="p-1 text-brTextMuted hover:text-brDangerText transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div>
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-brTextMuted w-5 h-5" />
                  <input
                    type="text"
                    value={personSearch}
                    onChange={(e) => setPersonSearch(e.target.value)}
                    placeholder="Buscar pessoa..."
                    className="w-full pl-10 pr-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
                  />
                </div>

                {personSearch && (
                  <div className="border border-brBorder rounded-lg max-h-60 overflow-y-auto">
                    {filteredPeople.length === 0 ? (
                      <div className="px-4 py-3 text-brTextMuted text-center">
                        Nenhuma pessoa encontrada
                      </div>
                    ) : (
                      filteredPeople.map(person => (
                        <button
                          key={person.id}
                          onClick={() => handleSelectPerson(person)}
                          className="w-full px-4 py-3 text-left text-brTextMain hover:bg-brGreen100 border-b border-brBorder/50 last:border-b-0 transition-colors"
                        >
                          {person.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Activity Selection */}
          {selectedPerson && (
            <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6">
              <h3 className="text-brTextMain font-bold mb-4">2. Selecionar Atividade</h3>
              
              {activities.length === 0 ? (
                <p className="text-brTextMuted text-center py-4">
                  Nenhuma atividade cadastrada
                </p>
              ) : (
                <>
                  <select
                    value={selectedActivity}
                    onChange={(e) => setSelectedActivity(e.target.value)}
                    className="w-full px-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen mb-4 bg-white text-brTextMain"
                  >
                    <option value="">Selecione uma atividade</option>
                    {activities.map(activity => (
                      <option key={activity.id} value={activity.id}>
                        {activity.activity} ({activity.points} pts)
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleAddActivity}
                    disabled={!selectedActivity}
                    className={`w-full py-3 rounded-lg transition-colors flex items-center justify-center gap-2 font-semibold ${
                      selectedActivity
                        ? 'bg-brGreen hover:bg-brGreenDark text-white shadow-md'
                        : 'bg-brNeutralBg text-brNeutralText cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-5 h-5" />
                    Adicionar Atividade
                  </button>
                </>
              )}
            </div>
          )}

          {/* Success Message */}
          {showSuccess && (
            <div className="bg-brGreen100 border border-brGreen200 text-brGreen px-4 py-3 rounded-lg flex items-center gap-2 font-medium">
              <CheckCircle className="w-5 h-5" />
              Atividade registrada com sucesso!
            </div>
          )}
        </div>

        {/* Right Column - Recent Activities */}
        <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6">
          <h3 className="text-brTextMain font-bold mb-4">Atividades Recentes</h3>
          
          {!selectedPerson ? (
            <p className="text-brTextMuted text-center py-8">
              Selecione uma pessoa para ver o histórico
            </p>
          ) : personRecords.length === 0 ? (
            <p className="text-brTextMuted text-center py-8">
              Nenhuma atividade registrada ainda
            </p>
          ) : (
            <div className="space-y-2">
              {personRecords.map(record => (
                <div
                  key={record.id}
                  className="flex items-center justify-between px-4 py-3 bg-brGreen100/50 rounded-lg"
                >
                  <div>
                    <p className="text-brTextMain font-medium">{record.activity}</p>
                    <p className="text-brTextMuted text-sm">
                      {new Date(record.created_at).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className={`font-bold ${record.points >= 0 ? 'text-brGreen' : 'text-brDangerText'}`}>
                    {record.points >= 0 ? `+${record.points} pts` : `${record.points} pts`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
