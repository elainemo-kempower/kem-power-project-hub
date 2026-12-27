'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { NavLinks } from './nav-links';

type Item = { label: string; href: string };

export function MobileNav({
  items,
  footer,
}: {
  items: Item[];
  footer: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Menu
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-64 bg-sidebar text-sidebar-foreground">
          <SheetHeader>
            <SheetTitle>KEM Power</SheetTitle>
          </SheetHeader>
          <div className="px-4">
            <NavLinks items={items} onNavigate={() => setOpen(false)} />
          </div>
          <div className="mt-auto px-4 pb-4">{footer}</div>
        </SheetContent>
      </Sheet>
    </>
  );
}