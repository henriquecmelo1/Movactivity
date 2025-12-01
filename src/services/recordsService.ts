import type { ActivityRecord } from '../models/record';
import supabase from '../supabase/supabase';

export function createRecordsService() {
  return {
    list: async (): Promise<ActivityRecord[]> => {
      const { data, error } = await supabase.from('Registros').select('*');
      if (error) throw new Error(error.message);
      // map snake_case DB to camelCase model
      return (data || []).map((r: any) => ({
        id: r.id,
        personId: r.person_id || r.personId,
        activityId: r.activity_id || r.activityId,
        created_at: r.created_at,
      })) as ActivityRecord[];
    },

    create: async (personId: string, activityId: string): Promise<ActivityRecord> => {
      // include authenticated user id so any RLS WITH CHECK passes
      const { data: userData, error: userErr } = await supabase.auth.getUser();
      if (userErr) throw new Error(userErr.message);
      const userId = userData?.user?.id;
      if (!userId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('Registros')
        .insert({ person_id: personId, activity_id: activityId, user_id: userId })
        .select()
        .single();
      if (error) throw new Error(error.message);
      const r: any = data;
      return {
        id: r.id,
        personId: r.person_id,
        activityId: r.activity_id,
        created_at: r.created_at,
      } as ActivityRecord;
    },

    get: async (id: string): Promise<ActivityRecord | null> => {
      const { data, error } = await supabase.from('Registros').select('*').eq('id', id).single();
      if (error && error.code !== 'PGRST116') throw new Error(error.message);
      if (!data) return null;
      const r: any = data;
      return { id: r.id, personId: r.person_id, activityId: r.activity_id, created_at: r.created_at } as ActivityRecord;
    },

    remove: async (id: string): Promise<void> => {
      const { error } = await supabase.from('Registros').delete().eq('id', id);
      if (error) throw new Error(error.message);
    },
  };
}
