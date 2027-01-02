'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function updateName(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.rpc('update_own_name', {
    new_name: String(formData.get('full_name') ?? ''),
  });
  if (error) redirect('/profile?status=error');

  revalidatePath('/', 'layout'); // refresh the name if the app shell shows it
  redirect('/profile?status=saved');
}