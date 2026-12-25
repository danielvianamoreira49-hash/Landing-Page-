import { createClient } from "@neon/neon-js/supabase";
import { createAuthClient } from "@neon/neon-js/auth";
import { BetterAuthReactAdapter } from "@neon/neon-js/auth/react/adapters";
import type { Database } from "./types";

export const NEON_DATABASE_URL =
  import.meta.env["VITE_NEON_URL"] ||
  "https://ep-little-morning-bl54nmyp.c-17.us-east-1.aws.neon.tech/neondb";

export const NEON_AUTH_URL =
  import.meta.env["VITE_NEON_AUTH_URL"] ||
  "https://ep-little-morning-bl54nmyp.neonauth.c-17.us-east-1.aws.neon.tech/neondb/auth";

// SupabaseAuthAdapter keeps the app's existing auth and PostgREST query calls compatible
// while the provider is Neon Managed Better Auth + Neon Data API.
export const supabase = createClient<Database>(NEON_DATABASE_URL);

// Direct Better Auth client is used only for Neon features that do not have a Supabase
// compatibility equivalent, such as email OTP password recovery and short-lived JWTs.
export const neonAuth = createAuthClient(NEON_AUTH_URL, {
  adapter: BetterAuthReactAdapter({
    fetchOptions: { credentials: "include" },
  }),
});
