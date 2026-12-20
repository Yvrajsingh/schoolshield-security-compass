import type { User, Session } from "@supabase/supabase-js";

export type AppRole = "admin" | "it_staff" | "viewer";
export type AccountRole = AppRole | "pending";

export interface AuthProfile {
  id: string;
  email: string | null;
  full_name: string;
  role: AccountRole;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: AuthProfile | null;
  loading: boolean;
  error: string | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}
