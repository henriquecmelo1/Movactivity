import type { Person } from '../models/person';
import supabase from '../supabase/supabase';

export function createPeopleService() {
	return {
		list: async (): Promise<Person[]> => {
			const { data, error } = await supabase.from('Pessoas').select('*');
			if (error) throw new Error(error.message);
			return (data as Person[]) || [];
		},

		create: async (name: string): Promise<Person> => {
				// include authenticated user id to satisfy RLS policies that require user_id
				const { data: userData, error: userErr } = await supabase.auth.getUser();
				if (userErr) throw new Error(userErr.message);
				const userId = userData?.user?.id;
				if (!userId) throw new Error('Not authenticated');

				const { data, error } = await supabase.from('Pessoas').insert({ name, user_id: userId }).select().single();
				if (error) throw new Error(error.message);
				return data as Person;
		},

		update: async (id: string, name: string): Promise<Person> => {
			// include user_id in update to satisfy WITH CHECK rules if present
			const { data: userData, error: userErr } = await supabase.auth.getUser();
			if (userErr) throw new Error(userErr.message);
			const userId = userData?.user?.id;
			if (!userId) throw new Error('Not authenticated');

			const { data, error } = await supabase.from('Pessoas').update({ name, user_id: userId }).eq('id', id).select().single();
			if (error) throw new Error(error.message);
			return data as Person;
		},

		get: async (id: string): Promise<Person | null> => {
			const { data, error } = await supabase.from('Pessoas').select('*').eq('id', id).single();
			if (error && error.code !== 'PGRST116') throw new Error(error.message);
			return (data as Person) || null;
		},

		remove: async (id: string): Promise<void> => {
			const { error } = await supabase.from('Pessoas').delete().eq('id', id);
			if (error) throw new Error(error.message);
		},
	};
}


