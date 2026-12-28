import { Suspense } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from './actions';
import { AuthCard } from '@/components/auth-card';

async function ErrorMessage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (!error) return null;
      return (
      <p className="rounded bg-card p-2 text-sm text-destructive">
        {error === 'invite'
          ? 'That invite link is invalid or expired.'
          : 'Invalid email or password. Please try again.'}
      </p>
    );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <AuthCard title="Sign In">
        <form action={signIn} className="flex flex-col gap-4">

          <Suspense fallback={null}>
            <ErrorMessage searchParams={searchParams} />
          </Suspense>

          <div className="flex flex-col gap-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>

          <SubmitButton pendingText="Signing in..." className="w-full">
            Sign In
          </SubmitButton>
        </form>
    </AuthCard>
  );
}