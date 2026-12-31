create function public.update_own_name(new_name text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if nullif(trim(new_name), '') is null then
    raise exception 'Name is required';
  end if;
  update public.profiles set full_name = trim(new_name)
  where id = (select auth.uid());
end;
$$;

revoke execute on function public.update_own_name(text) from public, anon;
grant execute on function public.update_own_name(text) to authenticated;