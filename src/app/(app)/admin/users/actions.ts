'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/require-admin';
import { adminClient } from '@/lib/supabase/admin';

const schema = z.object({
  email: z.string().email(),
  full_name: z.string().trim().min(1),
  role: z.enum(['technician', 'project_manager',
    'finance_manager', 'director_admin']),
  departments: z.array(z.string().uuid()),
});

export async function inviteUser(formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const parsed = schema.safeParse({
    email: formData.get('email'),
    full_name: formData.get('full_name'),
    role: formData.get('role'),
    departments: formData.getAll('departments'),
  });
  if (!parsed.success) redirect('/admin/users?error=input');
  const input = parsed.data;

  const { data, error } = await adminClient().auth.admin
    .inviteUserByEmail(input.email, { data: { full_name: input.full_name } });
  if (error) redirect('/admin/users?error=invite');
  const id = data.user.id;

  const { error: roleError } = await supabase.from('profiles')
    .update({ role: input.role, added_by: user.id }).eq('id', id);
  if (roleError) redirect('/admin/users?error=save');

  if (input.departments.length) {
    const { error: deptError } = await supabase.from('user_departments')
      .upsert(input.departments.map((d) => ({ user_id: id, department_id: d })));
    if (deptError) redirect('/admin/users?error=save');
  }
  redirect('/admin/users');
}

export async function addDepartment(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(formData.get('name')).trim();
  if (!name) redirect('/admin/users?error=input');
  const { error } = await supabase.from('departments').insert({ name });
  if (error) redirect('/admin/users?error=department');
  redirect('/admin/users');
}