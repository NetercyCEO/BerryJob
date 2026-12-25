import { CTASection } from "@/components/homepage/CTASection";
import { Features } from "@/components/homepage/Features";
import { Hero } from "@/components/homepage/Hero";
import { HowItWorks } from "@/components/homepage/HowItWorks";
import { LandingMotion } from "@/components/homepage/LandingMotion";
import { SuccessStory } from "@/components/homepage/SuccessStory";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);

  return (
    <LandingMotion>
      <Navbar isAuthenticated={isAuthenticated} />
      <main className="flex-1 overflow-x-clip">
        <Hero isAuthenticated={isAuthenticated} />
        <HowItWorks />
        <Features />
        <SuccessStory />
        <CTASection isAuthenticated={isAuthenticated} />
      </main>
      <Footer />
    </LandingMotion>
  );
}
