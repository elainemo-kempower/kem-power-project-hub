/*Ask claude for breakdown*/

create type public.user_role as enum (
  'technician', 'project_manager', 'finance_manager', 'director_admin'
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  role public.user_role not null default 'technician',
  added_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.user_departments (
  user_id uuid references public.profiles(id) on delete cascade,
  department_id uuid references public.departments(id) on delete cascade,
  primary key (user_id, department_id)
);

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.user_departments enable row level security;