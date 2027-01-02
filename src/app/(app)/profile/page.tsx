import { Suspense } from 'react';
import { io } from 'next/cache';
import { redirect } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { roleLabels } from '@/lib/nav';
import { createClient } from '@/lib/supabase/server';
import { updateName } from './actions';
import type { Role } from '@/lib/auth';

type Params = Promise<{ status?: string }>;

async function Profile({ searchParams }: { searchParams: Params }) {
  await io();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { status } = await searchParams;
  const { data: me } = await supabase.from('profiles')
    .select('full_name, email, role, user_departments(departments(name))')
    .eq('id', user.id).single();
  if (!me) return <p className="p-4">Your profile could not be loaded.</p>;

  const departments = me.user_departments
    .flatMap((link) => link.departments ?? [])
    .map((d) => d.name).join(', ');

  return (
    <div className="flex max-w-sm flex-col gap-6 p-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      {status === 'saved' && <p role="status">Your name was saved.</p>}
      {status === 'error' && (
        <p role="alert" className="text-destructive">Could not save your name.</p>
      )}

      <form action={updateName} className="flex flex-col gap-3">
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" autoComplete="name"
          defaultValue={me.full_name ?? ''} required />
        <SubmitButton pendingText="Saving...">Save name</SubmitButton>
      </form>

      <dl className="flex flex-col gap-2">
        <div><dt className="font-medium">Email</dt><dd>{me.email}</dd></div>
        <div><dt className="font-medium">Role</dt><dd>{roleLabels[me.role as Role]}</dd></div>
        <div><dt className="font-medium">Departments</dt><dd>{departments || 'None'}</dd></div>
      </dl>

      {['Pay rate', 'Hours', 'Certifications'].map((title) => (
        <section key={title}>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-muted-foreground">Coming in a later release.</p>
        </section>
      ))}
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<p className="p-4">Loading...</p>}>
      <Profile searchParams={searchParams} />
    </Suspense>
  );
}