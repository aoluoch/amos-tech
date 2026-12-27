-- Lets the request-password-reset Edge Function check an address. Server only: it would reveal who the admins are.
create function public.is_admin_email(p_email text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from private.admins a join auth.users u on u.id = a.user_id
    where lower(u.email) = lower(trim(p_email))
  );
$$;
revoke all on function public.is_admin_email(text) from public, anon, authenticated;
grant execute on function public.is_admin_email(text) to service_role;
