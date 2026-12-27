import { Suspense, type ReactNode } from 'react';
import { AppShell } from '@/components/app-shell';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}
    >
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}