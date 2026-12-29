select u.id, u.email, p.id as profile_id, p.role
from auth.users u
left join public.profiles p on p.id = u.id;