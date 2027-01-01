import { Suspense } from 'react';
import { io } from 'next/cache';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { roleLabels } from '@/lib/nav';
import { requireAdmin } from '@/lib/require-admin';
import { updateUser } from '../actions';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

async function EditUser({ params, searchParams }: Props) {
  await io();
  const { supabase, user } = await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const { data: person } = await supabase.from('profiles')
    .select('full_name, email, role, user_departments(department_id)')
    .eq('id', id).single();
  if (!person) notFound();
  const { data: departments } = await supabase.from('departments')
    .select('id, name').order('name');
  const current = person.user_departments.map((l) => l.department_id);
  const isSelf = id === user.id;
  const roleLocked = isSelf || person.role === 'director_admin';

  return (
    <form action={updateUser} className="flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Edit user</h1>
      <p className="text-sm">{person.email}</p>
      {error && <p className="text-destructive">Could not save. Check the form.</p>}
      <input type="hidden" name="id" value={id} />

      <Label htmlFor="full_name">Full name</Label>
      <Input id="full_name" name="full_name"
        defaultValue={person.full_name ?? ''} required />

      <Label htmlFor="role">Role</Label>
      <select id="role" name="role" defaultValue={person.role} disabled={roleLocked}
        className="rounded-md border bg-background p-2">
        {Object.entries(roleLabels)
          .filter(([value]) => value !== 'director_admin' || roleLocked)
          .map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
      </select>
      {roleLocked && (
        <p className="text-sm">
          Admin roles can only be changed by the system administrator. Please contact them for more details.
        </p>
      )}

      <fieldset>
        <legend className="text-sm font-medium">Departments</legend>
        {departments?.map((d) => (
          <label key={d.id} className="flex gap-2">
            <input type="checkbox" name="departments" value={d.id}
              defaultChecked={current.includes(d.id)} />
            {d.name}
          </label>
        ))}
      </fieldset>

      <SubmitButton pendingText="Saving...">Save changes</SubmitButton>
    </form>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<p className="p-4">Loading...</p>}>
      <EditUser {...props} />
    </Suspense>
  );
}