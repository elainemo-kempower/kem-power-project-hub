begin;
select plan(14);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'tech@rls.test'),
  ('00000000-0000-0000-0000-000000000002', 'admin@rls.test'),
  ('00000000-0000-0000-0000-000000000003', 'pm@rls.test'),
  ('00000000-0000-0000-0000-000000000004', 'finance@rls.test');
update public.profiles set role = 'director_admin' where id = '00000000-0000-0000-0000-000000000002';
update public.profiles set role = 'project_manager' where id = '00000000-0000-0000-0000-000000000003';
update public.profiles set role = 'finance_manager' where id = '00000000-0000-0000-0000-000000000004';
insert into public.departments (id, name)
  values ('00000000-0000-0000-0000-0000000000d1', 'RLS test dept');
insert into public.user_departments
  values ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000d1');

set local role authenticated;

-- technician
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
select is((select count(*)::int from public.profiles where email like '%@rls.test'), 1, 'tech sees only self');
select is((select count(*)::int from public.user_departments where user_id = '00000000-0000-0000-0000-000000000001'), 1, 'tech sees own department link');
update public.profiles set role = 'director_admin' where id = (select auth.uid());
select is(public.current_user_role()::text, 'technician', 'tech cannot self-promote');
select throws_ok($$insert into public.departments (name) values ('x-tech')$$, '42501');

-- finance manager
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-000000000004","role":"authenticated"}', true);
select is((select count(*)::int from public.profiles where email like '%@rls.test'), 1, 'finance sees only self');
select is((select count(*)::int from public.user_departments where user_id = '00000000-0000-0000-0000-000000000001'), 0, 'finance cannot see others'' links');
select throws_ok($$insert into public.departments (name) values ('x-fin')$$, '42501');

-- project manager
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-000000000003","role":"authenticated"}', true);
select is((select count(*)::int from public.profiles where email like '%@rls.test'), 4, 'PM sees all profiles');
select is((select count(*)::int from public.user_departments where user_id = '00000000-0000-0000-0000-000000000001'), 1, 'PM sees department links');
select throws_ok($$insert into public.departments (name) values ('x-pm')$$, '42501');

-- admin
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-000000000002","role":"authenticated"}', true);
select is((select count(*)::int from public.profiles where email like '%@rls.test'), 4, 'admin sees all profiles');
select lives_ok($$insert into public.departments (name) values ('x-admin')$$);
select lives_ok($$insert into public.user_departments values
  ('00000000-0000-0000-0000-000000000003',
   '00000000-0000-0000-0000-0000000000d1')$$, 'admin adds department link');

-- signed out
set local role anon;
select throws_ok('select * from public.profiles', '42501');

select * from finish();
rollback;
