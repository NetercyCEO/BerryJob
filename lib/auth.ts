import { cache } from "react";
import { redirect } from "next/navigation";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

type ProfileCompletionRow = {
  is_complete: boolean | null;
};

export type AuthenticatedUser = {
  id: string;
  email: string | undefined;
};

function isDynamicServerUsageError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: unknown }).digest === "DYNAMIC_SERVER_USAGE"
  );
}

export const getCurrentUser = cache(
  async (): Promise<AuthenticatedUser | null> => {
    if (!isSupabaseConfigured()) {
      return null;
    }

    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getClaims();

      const claims = data?.claims;
      if (error || !claims?.sub) {
        return null;
      }

      return {
        id: String(claims.sub),
        email: typeof claims.email === "string" ? claims.email : undefined,
      };
    } catch (error) {
      if (!isDynamicServerUsageError(error)) {
        console.error("[lib/auth] getCurrentUser", error);
      }
      return null;
    }
  },
);

export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function getPostLoginRedirectPath(userId: string): Promise<string> {
  if (!isSupabaseConfigured()) {
    return "/profile";
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("is_complete")
    .eq("id", userId)
    .maybeSingle<ProfileCompletionRow>();

  if (error || !data?.is_complete) {
    return "/profile";
  }

  return "/dashboard";
}
