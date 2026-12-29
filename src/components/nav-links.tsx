'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/lib/nav';

const base = 'rounded-md px-3 py-2 text-sm font-medium transition-colors';
const activeStyle = 'bg-sidebar-accent text-sidebar-accent-foreground';
const idleStyle = 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60';

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

function NavGroup({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const [toggled, setToggled] = useState<boolean | null>(null);
  // Open on admin pages until the user opens or closes it
  const open = toggled ?? active;

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        className={cn(
          base,
          'flex items-center justify-between text-left',
          active && !open ? activeStyle : idleStyle
        )}
      >
        {item.label}
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div className="ml-3 flex flex-col gap-1">
          {item.children?.map((child) => (
            <Link
              key={child.href}
              href={child.href}
              onClick={onNavigate}
              className={cn(
                base,
                isActive(pathname, child.href) ? activeStyle : idleStyle
              )}
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function NavLinks({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) =>
        item.children ? (
          <NavGroup key={item.href} item={item} onNavigate={onNavigate} />
        ) : (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              base,
              isActive(pathname, item.href) ? activeStyle : idleStyle
            )}
          >
            {item.label}
          </Link>
        )
      )}
    </nav>
  );
}