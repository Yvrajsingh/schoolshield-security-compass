create or replace function public.protect_audit_logs()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE'
     and new.user_id is null
     and new.id = old.id
     and new.action = old.action
     and new.resource_type = old.resource_type
     and new.resource_id is not distinct from old.resource_id
     and new.created_at = old.created_at then
    return new; -- account deleted: keep the entry, drop the user reference
  end if;
  raise exception 'audit log entries are permanent and cannot be changed or removed' using errcode = '42501';
end $$;

revoke execute on function public.protect_audit_logs() from public, anon, authenticated;

create trigger audit_logs_no_update_delete before update or delete on public.audit_logs
  for each row execute function public.protect_audit_logs();
create trigger audit_logs_no_truncate before truncate on public.audit_logs
  for each statement execute function public.protect_audit_logs();