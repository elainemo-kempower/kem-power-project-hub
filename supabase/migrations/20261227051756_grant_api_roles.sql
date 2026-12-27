grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.departments to authenticated;
grant select, insert, update, delete on public.user_departments to authenticated;

grant all on public.profiles to service_role;
grant all on public.departments to service_role;
grant all on public.user_departments to service_role;