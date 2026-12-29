import { Suspense } from 'react';
import { io } from 'next/cache';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requireAdmin } from '@/lib/require-admin';
import { addDepartment, inviteUser } from './actions';

type Params = Promise<{ error?: string }>;

const messages: Record<string, string> = {
  input: 'Check the form and try again.',
  invite: 'The invite could not be sent. The email may already be in use.',
  save: 'The invite was sent, but the role or departments were not saved.',
  department: 'Could not add that department. It may already exist.',
};

async function Users({ searchParams }: { searchParams: Params }) {
  await io();
  const { supabase } = await requireAdmin();
  const { error } = await searchParams;
  const { data: users } = await supabase.from('profiles')
    .select('id, full_name, email, role, user_departments(departments(name))')
    .order('full_name');
  const { data: departments } = await supabase.from('departments')
    .select('id, name').order('name');

  return (
    <div className="flex flex-col gap-8 p-4">
      <h1 className="text-2xl font-bold">Users</h1>
      {error && <p className="text-destructive">{messages[error]}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Departments</th></tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="py-2 pr-4">{u.full_name}</td>
                <td className="pr-4">{u.email}</td>
                <td className="pr-4">{u.role}</td>
                <td>
                  {u.user_departments.flatMap((l) => l.departments ?? [])
                    .map((d) => d.name).join(', ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={inviteUser} className="flex max-w-sm flex-col gap-3">
        <h2 className="text-lg font-semibold">Invite user</h2>
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" required />
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="off" required />
        <Label htmlFor="role">Role</Label>
        <select id="role" name="role" className="rounded-md border bg-background p-2">
          <option value="technician">Technician</option>
          <option value="project_manager">Project manager</option>
          <option value="finance_manager">Finance manager</option>
          <option value="director_admin">Admin</option>
        </select>
        <fieldset>
          <legend className="text-sm font-medium">Departments</legend>
          {departments?.map((d) => (
            <label key={d.id} className="flex gap-2">
              <input type="checkbox" name="departments" value={d.id} />
              {d.name}
            </label>
          ))}
        </fieldset>
        <SubmitButton pendingText="Inviting...">Send invite</SubmitButton>
      </form>

      <form action={addDepartment} className="flex max-w-sm flex-col gap-3">
        <h2 className="text-lg font-semibold">Add department</h2>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
        <SubmitButton pendingText="Adding...">Add department</SubmitButton>
      </form>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<p className="p-4">Loading...</p>}>
      <Users searchParams={searchParams} />
    </Suspense>
  );
}