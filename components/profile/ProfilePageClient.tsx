"use client";

import type { Profile } from "@/types";

import { MuseConnectorCard } from "./MuseConnectorCard";
import { ProfileForm } from "./ProfileForm";
import { ResumeSection } from "./ResumeSection";

type Props = {
  profile: Profile | null;
};

export function ProfilePageClient({ profile }: Props) {
  return (
    <>
      <MuseConnectorCard />
      <ResumeSection existingResumeUrl={profile?.resume_pdf_url ?? null} />
      <ProfileForm profile={profile} />
    </>
  );
}
