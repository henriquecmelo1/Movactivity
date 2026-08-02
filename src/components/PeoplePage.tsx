import { useState, useEffect } from 'react';
import { Search, Edit2, Trash2, UserPlus } from 'lucide-react';
import { createPeopleService } from '../services/peopleService';
import type { Person } from '../models/person';

export default function PeoplePage() {
  const peopleService = createPeopleService();

  const [people, setPeople] = useState<Person[]>([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const list = await peopleService.list();
        setPeople(list);
      } catch (err) {
        console.error('Erro ao carregar pessoas:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredPeople = people.filter((person: Person) =>
    (person.name || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const person = await peopleService.create(name.trim());
      setPeople((cur: Person[]) => [...cur, person]);
      setName('');
    } catch (err) {
      console.error('Erro ao adicionar pessoa:', err);
      alert('Erro ao adicionar pessoa');
    }
  };

  const handleEdit = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim()) return;
    try {
      const updated = await peopleService.update(id, editingName.trim());
      setPeople((cur: Person[]) => cur.map((p: Person) => (p.id === id ? updated : p)));
      setEditingId(null);
      setEditingName('');
    } catch (err) {
      console.error('Erro ao atualizar pessoa:', err);
      alert('Erro ao atualizar pessoa');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleDelete = async (id: string, personName: string) => {
    if (!confirm(`Deseja realmente excluir "${personName}"?`)) return;
    try {
      await peopleService.remove(id);
      setPeople((cur: Person[]) => cur.filter((p: Person) => p.id !== id));
    } catch (err) {
      console.error('Erro ao excluir pessoa:', err);
      alert('Erro ao excluir pessoa');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-brTextMain text-2xl font-bold mb-2">Cadastro de Pessoas</h1>
        <p className="text-brTextMuted">Gerencie as pessoas do sistema</p>
      </div>

      {/* Form */}
      <div className="bg-brBgCard rounded-xl shadow-sm border border-brBorder p-6 mb-6">
        <form onSubmit={handleSubmit} className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome da pessoa"
              className="w-full px-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
              required
            />
          </div>
          <button
            type="submit"
            className="bg-brGreen text-white px-6 py-2 rounded-lg hover:bg-brGreenDark transition-colors flex items-center gap-2 font-semibold"
          >
            <UserPlus className="w-5 h-5" />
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
              placeholder="Buscar pessoa..."
              className="w-full pl-10 pr-4 py-2 border border-brBorder rounded-lg focus:outline-none focus:ring-2 focus:ring-brGreen bg-white text-brTextMain"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-brBorder bg-brGreen100">
                <th className="text-left px-6 py-3 text-brTextMain font-semibold">Nome</th>
                <th className="text-right px-6 py-3 text-brTextMain font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredPeople.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-6 py-8 text-center text-brTextMuted">
                    {search ? 'Nenhuma pessoa encontrada' : 'Nenhuma pessoa cadastrada'}
                  </td>
                </tr>
              ) : (
                filteredPeople.map((person) => (
                  <tr key={person.id} className="border-b border-brBorder/50 hover:bg-brGreen100/50 transition-colors">
                    <td className="px-6 py-4">
                      {editingId === person.id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="px-3 py-1 border border-brBorder rounded focus:outline-none focus:ring-2 focus:ring-brGreen"
                          autoFocus
                        />
                      ) : (
                        <span className="text-brTextMain">{person.name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {editingId === person.id ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(person.id)}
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
                              onClick={() => handleEdit(person.id, person.name)}
                              className="p-2 text-brBlue hover:bg-brBlueLight rounded transition-colors"
                              title="Editar"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(person.id, person.name)}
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

        {filteredPeople.length > 0 && (
          <div className="px-6 py-3 border-t border-brBorder bg-brGreen100/50 text-brTextMuted">
            Total: {filteredPeople.length} {filteredPeople.length === 1 ? 'pessoa' : 'pessoas'}
          </div>
        )}
      </div>
    </div>
  );
}
