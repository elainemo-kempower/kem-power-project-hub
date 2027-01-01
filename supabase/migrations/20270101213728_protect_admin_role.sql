create function public.protect_admin_role()
returns trigger language plpgsql set search_path = ''
as $$
declare
  blocked boolean;
begin
  -- The dashboard SQL editor and server secret key have no auth.uid()
  if (select auth.uid()) is not null then
    if tg_op = 'INSERT' then
      blocked := new.role = 'director_admin';
    elsif tg_op = 'DELETE' then
      blocked := old.role = 'director_admin';
    else
      blocked := new.role is distinct from old.role
        and 'director_admin' in (old.role, new.role);
    end if;

    if blocked then
      raise exception 'Admin roles can only be changed in the Supabase dashboard'
        using errcode = '42501';
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger protect_admin_role
  before insert or update or delete on public.profiles
  for each row execute function public.protect_admin_role();