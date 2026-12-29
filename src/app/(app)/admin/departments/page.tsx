import { Suspense } from 'react';
import { io } from 'next/cache';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requireAdmin } from '@/lib/require-admin';
import { addDepartment } from './actions';

type Params = Promise<{ error?: string }>;

const messages: Record<string, string> = {
  input: 'Enter a department name.',
  department: 'Could not add that department. It may already exist.',
};

async function Departments({ searchParams }: { searchParams: Params }) {
  await io();
  const { supabase } = await requireAdmin();
  const { error } = await searchParams;
  const { data: departments } = await supabase.from('departments')
    .select('id, name').order('name');

  return (
    <div className="flex flex-col gap-8 p-4">
      <h1 className="text-2xl font-bold">Departments</h1>
      {error && <p className="text-destructive">{messages[error]}</p>}

      <ul>
        {departments?.map((d) => (
          <li key={d.id} className="border-t py-2">{d.name}</li>
        ))}
      </ul>

      <form action={addDepartment} className="flex max-w-sm flex-col gap-3">
        <Label htmlFor="name">New department name</Label>
        <Input id="name" name="name" required />
        <SubmitButton pendingText="Adding...">Add department</SubmitButton>
      </form>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<p className="p-4">Loading...</p>}>
      <Departments searchParams={searchParams} />
    </Suspense>
  );
}