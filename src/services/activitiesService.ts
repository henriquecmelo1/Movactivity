import type { Activity } from '../models/activity';
import supabase from '../supabase/supabase';

export function createActivitiesService() {
  return {
    list: async (): Promise<Activity[]> => {
      const { data, error } = await supabase.from('Atividades').select('*');
      if (error) throw new Error(error.message);
      return (data as Activity[]) || [];
    },

    create: async (activity: string, points: number): Promise<Activity> => {
      const { data, error } = await supabase.from('Atividades').insert({ activity, points }).select().single();
      if (error) throw new Error(error.message);
      return data as Activity;
    },

    update: async (id: string, activity: string, points: number): Promise<Activity> => {
      const { data, error } = await supabase.from('Atividades').update({ activity, points }).eq('id', id).select().single();
      if (error) throw new Error(error.message);
      return data as Activity;
    },

    get: async (id: string): Promise<Activity | null> => {
      const { data, error } = await supabase.from('Atividades').select('*').eq('id', id).single();
      if (error && error.code !== 'PGRST116') throw new Error(error.message);
      return (data as Activity) || null;
    },

    remove: async (id: string): Promise<void> => {
      const { error } = await supabase.from('Atividades').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
  };
}
