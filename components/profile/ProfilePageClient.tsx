"use client";

import type { Profile } from "@/types";

import { ProfileForm } from "./ProfileForm";
import { ResumeSection } from "./ResumeSection";

type Props = {
  profile: Profile | null;
};

export function ProfilePageClient({ profile }: Props) {
  return (
    <>
      <ResumeSection existingResumeUrl={profile?.resume_pdf_url ?? null} />
      <ProfileForm key={profile?.updated_at ?? "empty"} profile={profile} />
    </>
  );
}
