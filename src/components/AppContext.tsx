import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Person } from '../models/person';
import type { Activity } from '../models/activity';
import type { ActivityRecord } from '../models/record';
import { createPeopleService } from '../services/peopleService';
import { createActivitiesService } from '../services/activitiesService';
import { createRecordsService } from '../services/recordsService';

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

  // Using client-side Supabase services directly
  const peopleService = createPeopleService();
  const activitiesService = createActivitiesService();
  const recordsService = createRecordsService();

  const loadData = async () => {
    try {
      setLoading(true);
      const [peopleData, activitiesData, recordsData] = await Promise.all([
        peopleService.list(),
        activitiesService.list(),
        recordsService.list(),
      ]);

      setPeople(peopleData || []);
      setActivities(activitiesData || []);
      setRecords(recordsData || []);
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
      const person = await peopleService.create(name);
      setPeople([...people, person]);
    } catch (error) {
      console.error('Erro ao adicionar pessoa:', error);
      throw error;
    }
  };

  const updatePerson = async (id: string, name: string) => {
    try {
      const person = await peopleService.update(id, name);
      setPeople(people.map((p: Person) => (p.id === id ? person : p)));
    } catch (error) {
      console.error('Erro ao atualizar pessoa:', error);
      throw error;
    }
  };

  const deletePerson = async (id: string) => {
    try {
      await peopleService.remove(id);
      setPeople(people.filter((p: Person) => p.id !== id));
      setRecords(records.filter((r: ActivityRecord) => r.personId !== id));
    } catch (error) {
      console.error('Erro ao excluir pessoa:', error);
      throw error;
    }
  };

  const addActivity = async (name: string, points: number) => {
    try {
      const activity = await activitiesService.create(name, points);
      setActivities([...activities, activity]);
    } catch (error) {
      console.error('Erro ao adicionar atividade:', error);
      throw error;
    }
  };

  const updateActivity = async (id: string, name: string, points: number) => {
    try {
      const activity = await activitiesService.update(id, name, points);
      setActivities(activities.map((a: Activity) => (a.id === id ? activity : a)));
    } catch (error) {
      console.error('Erro ao atualizar atividade:', error);
      throw error;
    }
  };

  const deleteActivity = async (id: string) => {
    try {
      await activitiesService.remove(id);
      setActivities(activities.filter((a: Activity) => a.id !== id));
      setRecords(records.filter((r: ActivityRecord) => r.activityId !== id));
    } catch (error) {
      console.error('Erro ao excluir atividade:', error);
      throw error;
    }
  };

  const addRecord = async (personId: string, activityId: string) => {
    try {
      const record = await recordsService.create(personId, activityId);
      setRecords([...records, record]);
    } catch (error) {
      console.error('Erro ao adicionar registro:', error);
      throw error;
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      await recordsService.remove(id);
      setRecords(records.filter((r: ActivityRecord) => r.id !== id));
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
