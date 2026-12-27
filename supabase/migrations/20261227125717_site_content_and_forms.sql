-- Admin membership lives in a schema the Data API does not expose.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

-- security definer: callers must never be able to read private.admins themselves.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()));
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

create function public.is_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select private.is_admin(); $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Managed site copy: one row per page, public to read, admin to write.
create table public.pages (
  key text primary key check (key in (
    'site', 'home', 'about', 'services', 'projects', 'blog',
    'events', 'technologies', 'contact', 'quote', 'notFound'
  )),
  content jsonb not null check (
    jsonb_typeof(content) = 'object' and octet_length(content::text) <= 200000
  ),
  updated_at timestamptz not null default now()
);

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;
revoke all on function private.touch_updated_at() from public, anon;
grant execute on function private.touch_updated_at() to authenticated;

create trigger pages_touch before insert or update on public.pages
for each row execute function private.touch_updated_at();

alter table public.pages enable row level security;
revoke all on public.pages from public, anon, authenticated;
grant select on public.pages to anon, authenticated;
grant insert, update on public.pages to authenticated;

create policy "Anyone can read pages" on public.pages
  for select to anon, authenticated using (true);
create policy "Admins add pages" on public.pages
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit pages" on public.pages
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Form submissions: written only by the submit-form Edge Function (service role).
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null check (char_length(phone) between 1 and 40),
  message text not null check (char_length(message) between 1 and 5000)
);

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  phone text not null check (char_length(phone) between 1 and 40),
  company text not null check (char_length(company) between 1 and 160),
  services text[] not null check (cardinality(services) between 1 and 30),
  project_type text not null check (char_length(project_type) between 1 and 160),
  timeline text not null check (char_length(timeline) between 1 and 80),
  contact_method text not null check (char_length(contact_method) between 1 and 80),
  existing_url text not null default '' check (char_length(existing_url) <= 500),
  project_description text not null check (char_length(project_description) between 1 and 5000),
  desired_features text not null default '' check (char_length(desired_features) <= 5000),
  additional_info text not null default '' check (char_length(additional_info) <= 5000)
);

create index contact_messages_created_at_idx on public.contact_messages (created_at desc);
create index quote_requests_created_at_idx on public.quote_requests (created_at desc);

alter table public.contact_messages enable row level security;
alter table public.quote_requests enable row level security;
revoke all on public.contact_messages, public.quote_requests from public, anon, authenticated;
grant select, delete, update (status) on public.contact_messages, public.quote_requests to authenticated;

create policy "Admins read contact messages" on public.contact_messages
  for select to authenticated using ((select private.is_admin()));
create policy "Admins triage contact messages" on public.contact_messages
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete contact messages" on public.contact_messages
  for delete to authenticated using ((select private.is_admin()));

create policy "Admins read quote requests" on public.quote_requests
  for select to authenticated using ((select private.is_admin()));
create policy "Admins triage quote requests" on public.quote_requests
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete quote requests" on public.quote_requests
  for delete to authenticated using ((select private.is_admin()));

-- Rate limiting for the public forms. Stores a keyed hash, never the raw IP.
create table private.form_hits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index form_hits_created_at_idx on private.form_hits (created_at);
alter table private.form_hits enable row level security;
revoke all on private.form_hits from public, anon, authenticated;
grant select, insert, delete on private.form_hits to service_role;

create function public.allow_form_submission(p_ip_hash text) returns boolean
language plpgsql security invoker set search_path = ''
as $$
begin
  -- Serialise callers so parallel requests cannot all pass the count.
  perform pg_advisory_xact_lock(hashtext('form_hits'));
  delete from private.form_hits where created_at < now() - interval '1 day';
  if (select count(*) from private.form_hits
      where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes') >= 5
    or (select count(*) from private.form_hits
        where created_at > now() - interval '1 hour') >= 200
  then
    return false;
  end if;
  insert into private.form_hits (ip_hash) values (p_ip_hash);
  return true;
end;
$$;
revoke all on function public.allow_form_submission(text) from public, anon, authenticated;
grant execute on function public.allow_form_submission(text) to service_role;

alter publication supabase_realtime add table public.pages, public.contact_messages, public.quote_requests;
