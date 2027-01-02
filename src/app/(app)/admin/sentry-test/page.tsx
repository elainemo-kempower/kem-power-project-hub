import { Suspense } from 'react';
import { io } from 'next/cache';
import { requireAdmin } from '@/lib/require-admin';
import { TestButtons } from './buttons';

async function SentryTest() {
  await io();
  await requireAdmin();
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 className="text-2xl font-bold">Sentry test</h1>
      <TestButtons />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-4">Loading...</p>}>
      <SentryTest />
    </Suspense>
  );
}