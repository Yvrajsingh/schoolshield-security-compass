-- ============ Roles ============
create type public.app_role as enum ('admin', 'it_staff', 'viewer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  role text not null default 'pending' check (role in ('pending', 'admin', 'it_staff', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
grant select, update (full_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now()
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.has_any_role(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin', 'it_staff'))
$$;

revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.has_any_role(uuid) from public, anon;
revoke execute on function public.is_staff(uuid) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.has_any_role(uuid) to authenticated, service_role;
grant execute on function public.is_staff(uuid) to authenticated, service_role;

create policy "Users read own profile, admins read all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users update own name, admins update any" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create policy "Users read own role, admins read all" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ============ Shared trigger functions ============
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- profiles.role is a read-only mirror of user_roles; only the sync trigger may change it.
create or replace function public.protect_profile_role()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.id is distinct from old.id then
    raise exception 'profile id cannot be changed';
  end if;
  if new.role is distinct from old.role and pg_trigger_depth() < 2 then
    raise exception 'role can only be changed through the administrator role assignment process';
  end if;
  return new;
end $$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.sync_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    update public.profiles set role = 'pending' where id = old.user_id;
    return old;
  end if;
  update public.profiles set role = new.role::text where id = new.user_id;
  return new;
end $$;

create trigger user_roles_sync_profile after insert or update or delete on public.user_roles
  for each row execute function public.sync_profile_role();

-- New accounts get a profile and NO role; an admin must grant access.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ Application tables ============
create table public.assets (
  id uuid primary key default gen_random_uuid(),
  asset_name text not null check (length(btrim(asset_name)) > 0),
  asset_type text not null check (asset_type in ('website', 'workstation', 'server', 'router', 'switch', 'access_point', 'wireless_network', 'other')),
  description text,
  environment text not null default 'production' check (environment in ('production', 'staging', 'test', 'lab')),
  is_simulated boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index assets_asset_type_idx on public.assets (asset_type);
create index assets_is_simulated_idx on public.assets (is_simulated);
grant select, insert, update, delete on public.assets to authenticated;
grant all on public.assets to service_role;
alter table public.assets enable row level security;
create trigger assets_set_updated_at before update on public.assets
  for each row execute function public.set_updated_at();

create table public.assessment_sessions (
  id uuid primary key default gen_random_uuid(),
  module_name text not null check (module_name in ('website', 'lan', 'wlan', 'infrastructure', 'server')),
  assessment_type text not null,
  status text not null default 'Not Started' check (status in ('Not Started', 'In Progress', 'Completed', 'Requires Review')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  is_simulated boolean not null default false,
  check (completed_at is null or completed_at >= started_at)
);
create index assessment_sessions_created_by_idx on public.assessment_sessions (created_by);
create index assessment_sessions_module_idx on public.assessment_sessions (module_name);
create index assessment_sessions_status_idx on public.assessment_sessions (status);
create index assessment_sessions_started_at_idx on public.assessment_sessions (started_at desc);
grant select, insert, update, delete on public.assessment_sessions to authenticated;
grant all on public.assessment_sessions to service_role;
alter table public.assessment_sessions enable row level security;

create table public.assessment_results (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessment_sessions(id) on delete restrict,
  asset_id uuid references public.assets(id) on delete restrict,
  result_category text not null,
  result_status text not null check (result_status in ('Satisfactory', 'Needs Attention', 'Not Satisfactory', 'Observation')),
  details text,
  created_at timestamptz not null default now()
);
create index assessment_results_assessment_id_idx on public.assessment_results (assessment_id);
create index assessment_results_asset_id_idx on public.assessment_results (asset_id);
grant select, insert, update, delete on public.assessment_results to authenticated;
grant all on public.assessment_results to service_role;
alter table public.assessment_results enable row level security;

create table public.findings (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessment_sessions(id) on delete restrict,
  asset_id uuid references public.assets(id) on delete restrict,
  title text not null check (length(btrim(title)) > 0),
  description text,
  severity text not null check (severity in ('Critical', 'High', 'Medium', 'Low', 'Informational')),
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved', 'Accepted Risk')),
  verification_status text not null default 'Requires Verification' check (verification_status in ('Confirmed', 'Requires Verification', 'False Positive')),
  remediation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index findings_assessment_id_idx on public.findings (assessment_id);
create index findings_asset_id_idx on public.findings (asset_id);
create index findings_severity_idx on public.findings (severity);
create index findings_status_idx on public.findings (status);
create index findings_created_at_idx on public.findings (created_at desc);
grant select, insert, update, delete on public.findings to authenticated;
grant all on public.findings to service_role;
alter table public.findings enable row level security;
create trigger findings_set_updated_at before update on public.findings
  for each row execute function public.set_updated_at();

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  report_name text not null check (length(btrim(report_name)) > 0),
  report_type text not null check (report_type in ('website', 'lan', 'wlan', 'infrastructure', 'server', 'combined')),
  assessment_id uuid references public.assessment_sessions(id) on delete restrict,
  storage_path text unique,
  generated_at timestamptz not null default now(),
  generated_by uuid default auth.uid() references public.profiles(id) on delete set null,
  is_simulated boolean not null default false
);
create index reports_assessment_id_idx on public.reports (assessment_id);
create index reports_generated_by_idx on public.reports (generated_by);
create index reports_generated_at_idx on public.reports (generated_at desc);
grant select, insert, update, delete on public.reports to authenticated;
grant all on public.reports to service_role;
alter table public.reports enable row level security;

create table public.approved_scopes (
  id uuid primary key default gen_random_uuid(),
  scope_name text not null check (length(btrim(scope_name)) > 0),
  description text,
  approval_status text not null default 'Pending' check (approval_status in ('Pending', 'Approved', 'Rejected', 'Revoked')),
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index approved_scopes_approved_by_idx on public.approved_scopes (approved_by);
create index approved_scopes_status_idx on public.approved_scopes (approval_status);
grant select, insert, update, delete on public.approved_scopes to authenticated;
grant all on public.approved_scopes to service_role;
alter table public.approved_scopes enable row level security;

-- The approver is always the signed-in person who made the decision, never a value sent by the client.
create or replace function public.stamp_scope_approver()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.approved_by := case when new.approval_status = 'Pending' then null else auth.uid() end;
    elsif new.approval_status is distinct from old.approval_status then
      new.approved_by := case when new.approval_status = 'Pending' then null else auth.uid() end;
    else
      new.approved_by := old.approved_by;
    end if;
  end if;
  return new;
end $$;
create trigger approved_scopes_stamp_approver before insert or update on public.approved_scopes
  for each row execute function public.stamp_scope_approver();

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id uuid,
  created_at timestamptz not null default now()
);
create index audit_logs_user_id_idx on public.audit_logs (user_id);
create index audit_logs_resource_idx on public.audit_logs (resource_type, resource_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);
grant select on public.audit_logs to authenticated;
grant select, insert on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;

-- ============ Policies ============
-- assets
create policy "Role holders read assets" on public.assets for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff add assets" on public.assets for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "Staff edit assets" on public.assets for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));
create policy "Admins delete assets" on public.assets for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- assessment_sessions
create policy "Role holders read assessments" on public.assessment_sessions for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff start assessments" on public.assessment_sessions for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))) and created_by = (select auth.uid()));
create policy "Staff edit assessments" on public.assessment_sessions for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));
create policy "Admins delete assessments" on public.assessment_sessions for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- assessment_results
create policy "Role holders read results" on public.assessment_results for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff add results" on public.assessment_results for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "Staff edit results" on public.assessment_results for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));
create policy "Admins delete results" on public.assessment_results for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- findings
create policy "Role holders read findings" on public.findings for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff add findings" on public.findings for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "Staff edit findings" on public.findings for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));
create policy "Admins delete findings" on public.findings for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- reports
create policy "Role holders read reports" on public.reports for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff create reports" on public.reports for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))) and generated_by = (select auth.uid()));
create policy "Admins edit reports" on public.reports for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete reports" on public.reports for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- approved_scopes
create policy "Role holders read scopes" on public.approved_scopes for select to authenticated
  using ((select public.has_any_role((select auth.uid()))));
create policy "Staff propose scopes, admins add any" on public.approved_scopes for insert to authenticated
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or ((select public.has_role((select auth.uid()), 'it_staff')) and approval_status = 'Pending')
  );
create policy "Admins decide scopes" on public.approved_scopes for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete scopes" on public.approved_scopes for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- audit_logs: read-only for admins; no insert, update or delete policy for anyone.
create policy "Admins read audit logs" on public.audit_logs for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- ============ Automatic audit trail ============
create or replace function public.log_audit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  j jsonb;
  actor uuid;
begin
  if tg_op = 'DELETE' then j := to_jsonb(old); else j := to_jsonb(new); end if;
  select id into actor from public.profiles where id = auth.uid();
  insert into public.audit_logs (user_id, action, resource_type, resource_id)
  values (
    actor,
    lower(tg_op),
    tg_table_name,
    (case when tg_table_name = 'user_roles' then j ->> 'user_id' else j ->> 'id' end)::uuid
  );
  return null;
end $$;

create trigger assets_audit after insert or update or delete on public.assets
  for each row execute function public.log_audit();
create trigger assessment_sessions_audit after insert or update or delete on public.assessment_sessions
  for each row execute function public.log_audit();
create trigger findings_audit after insert or update or delete on public.findings
  for each row execute function public.log_audit();
create trigger reports_audit after insert or update or delete on public.reports
  for each row execute function public.log_audit();
create trigger approved_scopes_audit after insert or update or delete on public.approved_scopes
  for each row execute function public.log_audit();
create trigger user_roles_audit after insert or update or delete on public.user_roles
  for each row execute function public.log_audit();

-- ============ Administrator-controlled role assignment ============
create or replace function public.admin_set_user_role(_user_id uuid, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'only administrators can assign roles' using errcode = '42501';
  end if;
  if _user_id = auth.uid() then
    raise exception 'administrators cannot change their own role' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = _user_id) then
    raise exception 'user not found';
  end if;
  insert into public.user_roles (user_id, role) values (_user_id, _role)
  on conflict (user_id) do update set role = excluded.role;
end $$;

create or replace function public.admin_revoke_user_role(_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'only administrators can revoke roles' using errcode = '42501';
  end if;
  if _user_id = auth.uid() then
    raise exception 'administrators cannot change their own role' using errcode = '42501';
  end if;
  delete from public.user_roles where user_id = _user_id;
end $$;

revoke execute on function public.admin_set_user_role(uuid, public.app_role) from public, anon;
revoke execute on function public.admin_revoke_user_role(uuid) from public, anon;
grant execute on function public.admin_set_user_role(uuid, public.app_role) to authenticated;
grant execute on function public.admin_revoke_user_role(uuid) to authenticated;

revoke execute on function public.log_audit() from public, anon, authenticated;
revoke execute on function public.sync_profile_role() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;
revoke execute on function public.stamp_scope_approver() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ============ Private report storage ============
create policy "Role holders download report files" on storage.objects for select to authenticated
  using (bucket_id = 'reports' and (select public.has_any_role((select auth.uid()))));
create policy "Staff upload report files" on storage.objects for insert to authenticated
  with check (bucket_id = 'reports' and (select public.is_staff((select auth.uid()))));
create policy "Admins delete report files" on storage.objects for delete to authenticated
  using (bucket_id = 'reports' and (select public.has_role((select auth.uid()), 'admin')));

-- No role-checking policy may apply to signed-out visitors.
do $$
begin
  if exists (
    select 1 from pg_policies
    where roles && array['public', 'anon']::name[]
      and concat(qual, ' ', with_check) ~ '(has_role|has_any_role|is_staff)\('
  ) then
    raise exception 'a policy that calls a role helper still applies to anon';
  end if;
end $$;