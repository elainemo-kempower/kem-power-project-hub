'use server';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/require-admin';

export async function addDepartment(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(formData.get('name')).trim();
  if (!name) redirect('/admin/departments?error=input');
  const { error } = await supabase.from('departments').insert({ name });
  if (error) redirect('/admin/departments?error=department');
  redirect('/admin/departments');
}