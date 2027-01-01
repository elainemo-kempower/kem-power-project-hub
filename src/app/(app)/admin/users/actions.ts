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

export async function updateUser(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get('id'));
  const isSelf = id === user.id;
  const back = `/admin/users/${id}?error=save`;

  const parsed = schema.omit({ email: true })
    .partial({ role: true })
    .safeParse({
      full_name: formData.get('full_name'),
      role: formData.get('role') ?? undefined,
      departments: formData.getAll('departments'),
    });
  if (!parsed.success) redirect(back);
  const { full_name, role, departments } = parsed.data;

  // Ignore any role change to your own account
  const { error } = await supabase.from('profiles')
    .update(isSelf ? { full_name } : { full_name, role })
    .eq('id', id);
  if (error) redirect(back);

  // Add the checked departments, then remove the unchecked ones
  if (departments.length) {
    const { error: addError } = await supabase.from('user_departments')
      .upsert(departments.map((d) => ({ user_id: id, department_id: d })),
        { ignoreDuplicates: true });
    if (addError) redirect(back);
  }

  let remove = supabase.from('user_departments').delete().eq('user_id', id);
  if (departments.length) {
    remove = remove.not('department_id', 'in', `(${departments.join(',')})`);
  }
  const { error: removeError } = await remove;
  if (removeError) redirect(back);

  redirect('/admin/users');
}