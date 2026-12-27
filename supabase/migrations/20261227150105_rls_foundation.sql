create function public.current_user_role()
returns public.user_role
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

revoke execute on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated, service_role;

revoke all on public.profiles, public.departments, public.user_departments from anon;

create policy "managers read profiles" on public.profiles
  for select to authenticated
  using (public.current_user_role() in ('project_manager', 'director_admin'));

create policy "admin writes profiles" on public.profiles
  for all to authenticated
  using (public.current_user_role() = 'director_admin')
  with check (public.current_user_role() = 'director_admin');

create policy "anyone signed in reads departments" on public.departments
  for select to authenticated using (true);

create policy "admin writes departments" on public.departments
  for all to authenticated
  using (public.current_user_role() = 'director_admin')
  with check (public.current_user_role() = 'director_admin');

create policy "read own department links" on public.user_departments
  for select to authenticated
  using (user_id = (select auth.uid())
    or public.current_user_role() in ('project_manager', 'director_admin'));

create policy "admin writes department links" on public.user_departments
  for all to authenticated
  using (public.current_user_role() = 'director_admin')
  with check (public.current_user_role() = 'director_admin');