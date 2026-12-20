import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/components/auth/auth-provider";

export const Route = createFileRoute("/pending")({
  component: PendingPage,
});

function PendingPage() {
  const { user, profile, loading, error, signOut, refreshProfile } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      window.location.replace("/login");
    }
  }, [loading, user]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking account status...
      </main>
    );
  }

  const approved = profile?.role && profile.role !== "pending";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-7 shadow-xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          NetGuardian · Account status
        </p>

        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {approved ? "Account approved" : "Approval pending"}
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Signed in as <strong className="text-foreground">{user.email}</strong>.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}

        {approved ? (
          <>
            <p className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              Your assigned role is <strong>{profile.role}</strong>. The authenticated operational
              workspace is being prepared separately. The public demo remains available.
            </p>
            <button
              onClick={() => void refreshProfile()}
              className="mt-5 w-full rounded-lg border border-input px-4 py-2.5 text-sm font-semibold hover:bg-accent"
            >
              Refresh account status
            </button>
          </>
        ) : (
          <>
            <p className="mt-4 rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm leading-6 text-muted-foreground">
              Your email account is signed in, but an administrator has not assigned your
              NetGuardian role yet. You can use the public simulated demo while waiting.
            </p>
            <button
              onClick={() => void refreshProfile()}
              className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Check approval status
            </button>
          </>
        )}

        <a href="/" className="mt-4 block text-center text-sm text-primary hover:underline">
          Open public demo
        </a>
        <button
          onClick={() => void signOut()}
          className="mt-5 w-full text-sm text-muted-foreground hover:text-foreground"
        >
          Sign out
        </button>
      </section>
    </main>
  );
}
