import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import type { AuthContextValue, AuthProfile } from "@/lib/auth/auth-types";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ALLOWED_ROLES = ["admin", "it_staff", "viewer"] as const;

function isAppRole(role: string): role is (typeof ALLOWED_ROLES)[number] {
  return ALLOWED_ROLES.some((allowedRole) => allowedRole === role);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);

  const refreshProfile = useCallback(async () => {
    const currentRequest = ++requestId.current;

    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (currentRequest !== requestId.current) return;

    if (authError || !authData.user) {
      setUser(null);
      setProfile(null);
      setError(authError ? "Unable to verify your session." : null);
      return;
    }

    setUser(authData.user);

    const [profileResult, roleResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name")
        .eq("id", authData.user.id)
        .maybeSingle(),

      supabase.from("user_roles").select("role").eq("user_id", authData.user.id).maybeSingle(),
    ]);

    if (currentRequest !== requestId.current) return;

    if (profileResult.error || roleResult.error) {
      setProfile(null);
      setError("Unable to load your account permissions.");
      return;
    }

    if (!profileResult.data) {
      setProfile(null);
      setError("Your account profile is not available. Contact an administrator.");
      return;
    }

    const assignedRole = roleResult.data?.role ?? null;

    if (assignedRole !== null && !isAppRole(assignedRole)) {
      setProfile(null);
      setError("Your account has an unrecognised role.");
      return;
    }

    setProfile({
      id: profileResult.data.id,
      email: profileResult.data.email,
      full_name: profileResult.data.full_name,
      role: assignedRole ?? "pending",
    });

    setError(null);
  }, []);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (!nextSession) {
        requestId.current += 1;
        setProfile(null);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      // Run profile queries outside the Supabase auth callback.
      window.setTimeout(() => {
        if (!active) return;

        void refreshProfile().finally(() => {
          if (active) setLoading(false);
        });
      }, 0);
    });

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;

      if (sessionError) {
        setError("Unable to restore your session.");
        setLoading(false);
        return;
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);

      if (!data.session) {
        setLoading(false);
        return;
      }

      void refreshProfile().finally(() => {
        if (active) setLoading(false);
      });
    });

    return () => {
      active = false;
      requestId.current += 1;
      subscription.unsubscribe();
    };
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError("Unable to sign out. Please try again.");
      return;
    }

    requestId.current += 1;
    setSession(null);
    setUser(null);
    setProfile(null);
    setError(null);
    setLoading(false);
  }, []);

  const value: AuthContextValue = {
    user,
    session,
    profile,
    loading,
    error,
    refreshProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
