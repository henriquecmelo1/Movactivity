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
			const { data, error } = await supabase.from('Pessoas').insert({ name }).select().single();
			if (error) throw new Error(error.message);
			return data as Person;
		},

		update: async (id: string, name: string): Promise<Person> => {
			const { data, error } = await supabase.from('Pessoas').update({ name }).eq('id', id).select().single();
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


