import { redirect } from "next/navigation";

import { LoginCard } from "@/components/auth/LoginCard";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser, getPostLoginRedirectPath } from "@/lib/auth";

function getSafeNext(raw: string | string[] | undefined): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }
  return value;
}

type LoginPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const next = getSafeNext(params.next);

  const user = await getCurrentUser();
  if (user) {
    redirect(next ?? (await getPostLoginRedirectPath(user.id)));
  }

  return (
    <>
      <Navbar />
      <main>
        <LoginCard error={error} next={next} />
      </main>
      <div className="px-4 sm:px-6 lg:px-8">
        <Footer />
      </div>
    </>
  );
}
