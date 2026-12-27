import { cache } from 'react';
import { io } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type Role =
  | 'technician'
  | 'project_manager'
  | 'finance_manager'
  | 'director_admin';

export type Profile = {
  full_name: string | null;
  email: string | null;
  role: Role;
};

export const getCurrentProfile = cache(async () => {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data, error } = await supabase
  .from('profiles')
  .select('full_name, email, role')
  .eq('id', user.id)
  .maybeSingle();

if (error) console.error('Profile load failed:', error.message);

return { user, profile: data as Profile | null };
});