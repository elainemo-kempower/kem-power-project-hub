begin;
select plan(4);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'me@own.test'),
  ('00000000-0000-0000-0000-0000000000e2', 'other@own.test');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}', true);

select lives_ok($$select public.update_own_name('  New Name  ')$$, 'user can rename self');
select is((select full_name from public.profiles where id = (select auth.uid())),
  'New Name', 'name is saved and trimmed');
select throws_ok($$select public.update_own_name('   ')$$, 'P0001');

reset role;
select is((select full_name from public.profiles
  where id = '00000000-0000-0000-0000-0000000000e2'), null, 'others unchanged');

select * from finish();
rollback;