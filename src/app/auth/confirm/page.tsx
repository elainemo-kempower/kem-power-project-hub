import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AuthCard } from '@/components/auth-card';
import { SubmitButton } from '@/components/submit-button';

type Params = Promise<{ token_hash?: string }>;

async function accept(formData: FormData) {
  'use server';
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    type: 'invite',
    token_hash: String(formData.get('token_hash')),
  });
  if (error) redirect('/login?error=invite');
  redirect('/set-password');
}

async function AcceptForm({ searchParams }: { searchParams: Params }) {
  const { token_hash } = await searchParams;
  return (
    <form action={accept}>
      <input type="hidden" name="token_hash" value={token_hash ?? ''} />
      <SubmitButton pendingText="Accepting..." className="w-full">
        Accept invite
      </SubmitButton>
    </form>
  );
}

export default function Page({ searchParams }: { searchParams: Params }) {
  return (
    <AuthCard title="You're invited to KEM Power Project Hub!">
      <Suspense fallback={<p>Loading...</p>}>
        <AcceptForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
