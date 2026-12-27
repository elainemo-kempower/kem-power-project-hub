import { Suspense } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signIn } from './actions';

async function ErrorMessage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p className="text-sm text-destructive">
      Invalid email or password. Please try again.
    </p>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  //leave bg-to in the wrapper around the form match sidebar
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-lg bg-[oklch(0.25_0.05_154)] p-6 text-white">
        <form action={signIn} className="flex w-full max-w-sm flex-col gap-4">
          <h1 className="text-2xl font-bold">Sign In</h1>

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
      </div>
    </main>
  );
}