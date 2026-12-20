<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Database
- This Supabase project grants ALL on every new `public` table to `anon`, `authenticated` and `service_role` by default. Every migration that creates a table must `REVOKE ALL ... FROM anon, authenticated` and then grant only what its policies need. Why: RLS alone left stray write grants on `user_roles` and `audit_logs`.
- Roles live in `public.user_roles` (one row per user); `profiles.role` is a trigger-maintained read-only mirror. Change roles only through `admin_set_user_role` / `admin_revoke_user_role`. Why: prevents self-promotion.
- `audit_logs` is written only by the `log_audit` trigger and is immutable (trigger-enforced). Never add client insert/update/delete paths to it.
- Rows from simulation mode are stored with `is_simulated = true` (assets, assessment_sessions, reports); real and simulated rows are never merged in one view without a label.
