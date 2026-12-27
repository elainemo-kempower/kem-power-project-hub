import type { Role } from '@/lib/auth';

export type NavItem = { label: string; href: string; roles?: Role[] };

const items: NavItem[] = [
  { label: 'Dashboard', href: '/' },
  { label: 'Projects', href: '/projects' },
  {
    label: 'Equipment',
    href: '/equipment',
    roles: ['technician', 'project_manager', 'director_admin'],
  },
  { label: 'Profile', href: '/profile' },
  { label: 'Admin', href: '/admin/users', roles: ['director_admin'] },
];

export const roleLabels: Record<Role, string> = {
  technician: 'Technician',
  project_manager: 'Project Manager',
  finance_manager: 'Finance Manager',
  director_admin: 'Director / Admin',
};

export function navItemsFor(role: Role): NavItem[] {
  return items.filter((i) => !i.roles || i.roles.includes(role));
}