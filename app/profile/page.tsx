export const dynamic = "force-dynamic";

import { Navbar } from "@/components/layout/Navbar";
import { ProfileAttentionBanner } from "@/components/profile/ProfileAttentionBanner";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";
import { requireUser } from "@/lib/auth";
import { calculateCompletion } from "@/lib/profile-utils";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export default async function ProfilePage() {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: rawProfile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  const profile: Profile | null = rawProfile
    ? { ...rawProfile, email: rawProfile.email ?? user.email ?? null }
    : null;

  const { completionPercent, missingFields } = calculateCompletion({
    full_name: profile?.full_name ?? null,
    phone: profile?.phone ?? null,
    location: profile?.location ?? null,
    current_title: profile?.current_title ?? null,
    experience_level: profile?.experience_level ?? null,
    years_experience: profile?.years_experience ?? null,
    skills: profile?.skills ?? [],
    work_experience: profile?.work_experience ?? null,
    education: profile?.education ?? null,
  });

  return (
    <>
      <Navbar isAuthenticated />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-6 px-4 pb-24 pt-8 sm:px-6 md:pb-8 lg:px-8">
        <ProfileAttentionBanner
          completionPercent={completionPercent}
          missingFields={missingFields}
        />
        <ProfilePageClient profile={profile} />
      </main>
    </>
  );
}
