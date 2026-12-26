import { Suspense } from 'react';
import { io } from 'next/cache';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { signOut } from './login/actions';

async function UserPanel() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <>
      <p className="mb-4">Signed in as {user.email}</p>
      <form action={signOut}>
        <Button type="submit" variant="destructive">
          Sign Out
        </Button>
      </form>
    </>
  );
}

export default function HomePage() {
  return (
    <main className="p-8">
      <Suspense fallback={<p>Loading...</p>}>
        <UserPanel />
      </Suspense>
    </main>
  );
}