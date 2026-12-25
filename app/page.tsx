import { Hero } from "@/components/homepage/Hero";
import { LandingMotion } from "@/components/homepage/LandingMotion";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);

  return (
    <LandingMotion>
      <main className="min-h-[100dvh] overflow-x-clip">
        <Hero isAuthenticated={isAuthenticated} />
      </main>
    </LandingMotion>
  );
}
