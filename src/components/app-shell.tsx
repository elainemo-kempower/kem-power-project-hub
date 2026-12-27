import type { ReactNode } from 'react';
import { SubmitButton } from '@/components/submit-button';
import { signOut } from '@/app/login/actions';
import { getCurrentProfile } from '@/lib/auth';
import { navItemsFor, roleLabels } from '@/lib/nav';
import { NavLinks } from './nav-links';
import { MobileNav } from './mobile-nav';

export async function AppShell({ children }: { children: ReactNode }) {
  const { user, profile } = await getCurrentProfile();
  const items = profile ? navItemsFor(profile.role) : [];
  const name = profile?.full_name ?? user.email ?? 'Signed in';

  const account = (
    <div className="flex flex-col gap-2 border-t border-sidebar-border pt-4">
      <div className="text-sm">
        <p className="font-medium">{name}</p>
        {profile && (
          <p className="text-sidebar-foreground/70">{roleLabels[profile.role]}</p>
        )}
      </div>
      <form action={signOut}>
        <SubmitButton variant="secondary" size="sm" className="w-full" pendingText="Signing out...">
          Sign Out
        </SubmitButton>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden border-r bg-sidebar p-4 text-sidebar-foreground md:flex md:flex-col md:gap-6">
        <div className="text-lg font-semibold">KEM Power</div>
        <NavLinks items={items} />
        <div className="mt-auto">{account}</div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between border-b p-3 md:hidden">
          <MobileNav items={items} footer={account} />
          <span className="text-sm font-medium">KEM Power</span>
        </header>
        <main className="flex-1 p-6">
          {!profile && (
            <p className="mb-4 rounded-md border border-destructive/50 p-3 text-sm text-destructive">
              Your profile could not be loaded. Ask an administrator to check your account.
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}