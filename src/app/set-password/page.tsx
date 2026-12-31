import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Suspense } from 'react';
import { AuthCard } from '@/components/auth-card';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NewPasswordField } from '@/components/new-password-field';
import { MIN_LENGTH, passwordChecks } from '@/lib/password';
import { io } from 'next/cache';

async function completeNewProfile(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const password = String(formData.get('password'));
  const confirm = String(formData.get('confirm_password'));
  if (password !== confirm) redirect('/set-password?error=mismatch');

  // Check the same rules on the server
  if (!passwordChecks(password).every((check) => check.ok)) {
    redirect('/set-password?error=weak');
  }

  const { error: nameError } = await supabase.rpc('update_own_name', {
    new_name: String(formData.get('full_name') ?? ''),
  });
  if (nameError) redirect('/set-password?error=save');

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect('/set-password?error=save');
  redirect('/');
}

type Params = Promise<{ error?: string }>;

async function ErrorMessage({ searchParams }: { searchParams: Params }) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p className="rounded bg-card p-2 text-sm text-destructive">
            {error === 'mismatch'
        ? 'Those passwords do not match.'
        : error === 'weak'
          ? 'Please meet all the password rules.'
          : 'Could not save that password. Please try another.'}
    </p>
  );
}

async function NameField() {
  await io();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data } = await supabase.from('profiles')
    .select('full_name').eq('id', user.id).single();

  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="full_name">Full name</Label>
      <Input id="full_name" name="full_name" autoComplete="name"
        defaultValue={data?.full_name ?? ''} required />
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <AuthCard title="Set your password">
      <Suspense fallback={null}>
        <ErrorMessage searchParams={searchParams} />
      </Suspense>

      <form action={completeNewProfile} className="flex flex-col gap-4">
        <Suspense fallback={<p>Loading...</p>}>
          <NameField />
        </Suspense>
        <NewPasswordField />

        <div className="flex flex-col gap-1">
          <Label htmlFor="confirm_password">Confirm password</Label>
          <Input id="confirm_password" name="confirm_password" type="password"
            autoComplete="new-password" minLength={MIN_LENGTH} required />
        </div>

        <SubmitButton pendingText="Saving..." className="w-full">
          Save password
        </SubmitButton>
      </form>
    </AuthCard>
  );
}