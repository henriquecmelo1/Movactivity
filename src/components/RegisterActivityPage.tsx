import { useState } from 'react';
import { Search, Plus, X, CheckCircle } from 'lucide-react';
import { useApp } from './AppContext';

export default function RegisterActivityPage() {
  const { people, activities, records, addRecord } = useApp();
  const [personSearch, setPersonSearch] = useState('');
  const [selectedPerson, setSelectedPerson] = useState<{ id: string; name: string } | null>(null);
  const [selectedActivity, setSelectedActivity] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const filteredPeople = people.filter(person =>
    person.name.toLowerCase().includes(personSearch.toLowerCase())
  );

  const handleSelectPerson = (person: { id: string; name: string }) => {
    setSelectedPerson(person);
    setPersonSearch('');
  };

  const handleAddActivity = () => {
    if (selectedPerson && selectedActivity) {
      addRecord(selectedPerson.id, selectedActivity);
      setSelectedActivity('');
      
      // Show success message
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    }
  };

  const handleClearPerson = () => {
    setSelectedPerson(null);
    setSelectedActivity('');
  };

  const getPersonRecords = () => {
    if (!selectedPerson) return [];
    
    return records
      .filter(r => r.personId === selectedPerson.id)
      .map(record => {
        const activity = activities.find(a => a.id === record.activityId);
        return {
          ...record,
          activityName: activity?.name || 'Atividade removida',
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
        <h1 className="text-slate-900 mb-2">Registrar Atividade</h1>
        <p className="text-slate-600">Adicione atividades realizadas pelas pessoas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Registration */}
        <div className="space-y-6">
          {/* Person Selection */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h3 className="text-slate-900 mb-4">1. Selecionar Pessoa</h3>
            
            {selectedPerson ? (
              <div className="flex items-center justify-between bg-slate-100 px-4 py-3 rounded-lg">
                <span className="text-slate-900">{selectedPerson.name}</span>
                <button
                  onClick={handleClearPerson}
                  className="p-1 text-slate-600 hover:text-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div>
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    value={personSearch}
                    onChange={(e) => setPersonSearch(e.target.value)}
                    placeholder="Buscar pessoa..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                {personSearch && (
                  <div className="border border-slate-200 rounded-lg max-h-60 overflow-y-auto">
                    {filteredPeople.length === 0 ? (
                      <div className="px-4 py-3 text-slate-500 text-center">
                        Nenhuma pessoa encontrada
                      </div>
                    ) : (
                      filteredPeople.map(person => (
                        <button
                          key={person.id}
                          onClick={() => handleSelectPerson(person)}
                          className="w-full px-4 py-3 text-left hover:bg-slate-50 border-b border-slate-100 last:border-b-0 transition-colors"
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
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h3 className="text-slate-900 mb-4">2. Selecionar Atividade</h3>
              
              {activities.length === 0 ? (
                <p className="text-slate-500 text-center py-4">
                  Nenhuma atividade cadastrada
                </p>
              ) : (
                <>
                  <select
                    value={selectedActivity}
                    onChange={(e) => setSelectedActivity(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 mb-4"
                  >
                    <option value="">Selecione uma atividade</option>
                    {activities.map(activity => (
                      <option key={activity.id} value={activity.id}>
                        {activity.name} ({activity.points} pts)
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleAddActivity}
                    disabled={!selectedActivity}
                    className={`w-full py-3 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      selectedActivity
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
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
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Atividade registrada com sucesso!
            </div>
          )}
        </div>

        {/* Right Column - Recent Activities */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <h3 className="text-slate-900 mb-4">Atividades Recentes</h3>
          
          {!selectedPerson ? (
            <p className="text-slate-500 text-center py-8">
              Selecione uma pessoa para ver o histórico
            </p>
          ) : personRecords.length === 0 ? (
            <p className="text-slate-500 text-center py-8">
              Nenhuma atividade registrada ainda
            </p>
          ) : (
            <div className="space-y-2">
              {personRecords.map(record => (
                <div
                  key={record.id}
                  className="flex items-center justify-between px-4 py-3 bg-slate-50 rounded-lg"
                >
                  <div>
                    <p className="text-slate-900">{record.activityName}</p>
                    <p className="text-slate-500">
                      {new Date(record.date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="text-green-600">
                    +{record.points} pts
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
