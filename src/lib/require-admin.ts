import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await supabase.from('profiles')
    .select('role').eq('id', user.id).single();
  if (me?.role !== 'director_admin') redirect('/');
  return { supabase, user };
}