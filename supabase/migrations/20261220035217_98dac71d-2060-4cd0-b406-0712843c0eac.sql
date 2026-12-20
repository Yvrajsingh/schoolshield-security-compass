revoke all on public.profiles, public.user_roles, public.assets, public.assessment_sessions,
  public.assessment_results, public.findings, public.reports, public.approved_scopes, public.audit_logs
  from anon, authenticated;

grant select, update (full_name) on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.assets, public.assessment_sessions, public.assessment_results,
  public.findings, public.reports, public.approved_scopes to authenticated;
grant select on public.audit_logs to authenticated;

revoke all on public.audit_logs from service_role;
grant select, insert on public.audit_logs to service_role;