import type { EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

import { getPostLoginRedirectPath } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function getSafeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return null;
  }
  return raw;
}

const VALID_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

export async function GET(request: NextRequest): Promise<NextResponse> {
  const loginUrl = new URL("/login", request.url);

  try {
    const callbackError = request.nextUrl.searchParams.get("error");
    const code = request.nextUrl.searchParams.get("code");
    const tokenHash = request.nextUrl.searchParams.get("token_hash");
    const typeParam = request.nextUrl.searchParams.get("type");
    const next = getSafeNext(request.nextUrl.searchParams.get("next"));

    if (callbackError) {
      loginUrl.searchParams.set("error", "callback");
      return NextResponse.redirect(loginUrl);
    }

    const supabase = await createClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        console.error("[auth/callback] exchangeCodeForSession", error);
        loginUrl.searchParams.set("error", "callback");
        return NextResponse.redirect(loginUrl);
      }
    } else if (
      tokenHash &&
      typeParam &&
      VALID_OTP_TYPES.has(typeParam as EmailOtpType)
    ) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: typeParam as EmailOtpType,
      });
      if (error) {
        console.error("[auth/callback] verifyOtp", error);
        loginUrl.searchParams.set("error", "callback");
        return NextResponse.redirect(loginUrl);
      }
    } else {
      loginUrl.searchParams.set("error", "callback");
      return NextResponse.redirect(loginUrl);
    }

    if (next) {
      return NextResponse.redirect(new URL(next, request.url));
    }

    const { data: userData } = await supabase.auth.getUser();
    const redirectPath = userData.user
      ? await getPostLoginRedirectPath(userData.user.id)
      : "/profile";

    return NextResponse.redirect(new URL(redirectPath, request.url));
  } catch (error) {
    console.error("[auth/callback]", error);
    loginUrl.searchParams.set("error", "callback");
    return NextResponse.redirect(loginUrl);
  }
}
