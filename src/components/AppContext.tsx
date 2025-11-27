import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info.tsx';

export type Person = {
  id: string;
  name: string;
};

export type Activity = {
  id: string;
  name: string;
  points: number;
};

export type ActivityRecord = {
  id: string;
  personId: string;
  activityId: string;
  date: string;
};

type AppContextType = {
  people: Person[];
  activities: Activity[];
  records: ActivityRecord[];
  loading: boolean;
  addPerson: (name: string) => Promise<void>;
  updatePerson: (id: string, name: string) => Promise<void>;
  deletePerson: (id: string) => Promise<void>;
  addActivity: (name: string, points: number) => Promise<void>;
  updateActivity: (id: string, name: string, points: number) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  addRecord: (personId: string, activityId: string) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  loadData: () => Promise<void>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

type AppProviderProps = {
  children: ReactNode;
  accessToken: string;
};

export function AppProvider({ children, accessToken }: AppProviderProps) {
  const [people, setPeople] = useState<Person[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-99eb3aff${endpoint}`,
      {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
          ...options.headers,
        },
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Erro na requisição');
    }

    return response.json();
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [peopleData, activitiesData, recordsData] = await Promise.all([
        apiCall('/people'),
        apiCall('/activities'),
        apiCall('/records'),
      ]);

      setPeople(peopleData.people || []);
      setActivities(activitiesData.activities || []);
      setRecords(recordsData.records || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addPerson = async (name: string) => {
    try {
      const data = await apiCall('/people', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      setPeople([...people, data.person]);
    } catch (error) {
      console.error('Erro ao adicionar pessoa:', error);
      throw error;
    }
  };

  const updatePerson = async (id: string, name: string) => {
    try {
      const data = await apiCall(`/people/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name }),
      });
      setPeople(people.map(p => p.id === id ? data.person : p));
    } catch (error) {
      console.error('Erro ao atualizar pessoa:', error);
      throw error;
    }
  };

  const deletePerson = async (id: string) => {
    try {
      await apiCall(`/people/${id}`, { method: 'DELETE' });
      setPeople(people.filter(p => p.id !== id));
      setRecords(records.filter(r => r.personId !== id));
    } catch (error) {
      console.error('Erro ao excluir pessoa:', error);
      throw error;
    }
  };

  const addActivity = async (name: string, points: number) => {
    try {
      const data = await apiCall('/activities', {
        method: 'POST',
        body: JSON.stringify({ name, points }),
      });
      setActivities([...activities, data.activity]);
    } catch (error) {
      console.error('Erro ao adicionar atividade:', error);
      throw error;
    }
  };

  const updateActivity = async (id: string, name: string, points: number) => {
    try {
      const data = await apiCall(`/activities/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, points }),
      });
      setActivities(activities.map(a => a.id === id ? data.activity : a));
    } catch (error) {
      console.error('Erro ao atualizar atividade:', error);
      throw error;
    }
  };

  const deleteActivity = async (id: string) => {
    try {
      await apiCall(`/activities/${id}`, { method: 'DELETE' });
      setActivities(activities.filter(a => a.id !== id));
      setRecords(records.filter(r => r.activityId !== id));
    } catch (error) {
      console.error('Erro ao excluir atividade:', error);
      throw error;
    }
  };

  const addRecord = async (personId: string, activityId: string) => {
    try {
      const data = await apiCall('/records', {
        method: 'POST',
        body: JSON.stringify({ personId, activityId }),
      });
      setRecords([...records, data.record]);
    } catch (error) {
      console.error('Erro ao adicionar registro:', error);
      throw error;
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await apiCall(`/records/${id}`, { method: 'DELETE' });
      setRecords(records.filter(r => r.id !== id));
    } catch (error) {
      console.error('Erro ao excluir registro:', error);
      throw error;
    }
  };

  return (
    <AppContext.Provider
      value={{
        people,
        activities,
        records,
        loading,
        addPerson,
        updatePerson,
        deletePerson,
        addActivity,
        updateActivity,
        deleteActivity,
        addRecord,
        deleteRecord,
        loadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
