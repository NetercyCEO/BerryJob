export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

import { OAuthConsentCard } from "@/components/auth/OAuthConsentCard";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/auth";

type Props = {
  searchParams: Promise<{
    authorization_id?: string | string[];
  }>;
};

export default async function OAuthConsentPage({ searchParams }: Props) {
  const params = await searchParams;
  const rawAuthId = params.authorization_id;
  const authorizationId = Array.isArray(rawAuthId) ? rawAuthId[0] : rawAuthId;

  const user = await getCurrentUser();
  if (!user) {
    const returnPath = authorizationId
      ? `/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`
      : "/dashboard";
    redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  }

  return (
    <>
      <Navbar isAuthenticated />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {authorizationId ? (
          <OAuthConsentCard authorizationId={authorizationId} />
        ) : (
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
            <h1 className="text-xl font-semibold text-text-primary">
              Missing Authorization Request
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              No authorization_id was provided. Start the connection from your
              Muse custom connector settings.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
