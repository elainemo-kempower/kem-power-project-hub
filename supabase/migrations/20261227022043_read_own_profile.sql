create policy "read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));