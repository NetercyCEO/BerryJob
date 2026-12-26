"use client";

import { useRef, useState, useTransition } from "react";
import { ChevronDown, Loader2, Plus, Trash2, X } from "lucide-react";

import { saveProfile, type WorkExperienceEntry } from "@/actions/profile";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";
import type { EducationTrack, Profile } from "@/types";

type Props = {
  profile: Profile | null;
};

const defaultWorkEntry = (): WorkExperienceEntry => ({
  company: "",
  title: "",
  start_date: "",
  end_date: "",
  is_current: false,
  responsibilities: "",
});

const EXPERIENCE_LEVELS = [
  "Junior",
  "Mid-Level",
  "Senior",
  "Lead",
  "Manager",
  "Director",
  "Executive",
];

const EDUCATION_TRACKS: EducationTrack[] = ["MBO", "HBO", "WO", "Other"];

const WORK_AUTH_OPTIONS = [
  "EU / Dutch Citizen",
  "Permanent Resident (NL)",
  "Student Permit (Study / Stage)",
  "Highly Skilled Migrant",
  "Orientation Year (Zoekjaar)",
  "Requires Sponsorship",
];

const DEGREE_OPTIONS = [
  "MBO Level 1",
  "MBO Level 2",
  "MBO Level 3",
  "MBO Level 4",
  "HBO Associate Degree",
  "HBO Bachelor",
  "WO Bachelor",
  "Master's",
  "Ph.D.",
  "High School",
  "Bootcamp / Certificate",
];

const REMOTE_OPTIONS = ["Any", "Remote Only", "Hybrid", "On-site"];
const TONE_OPTIONS = ["Professional", "Warm & Direct", "Concise", "Enthusiastic"];

const baseFieldClass =
  "block box-border w-full min-w-0 max-w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm leading-5 placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
const inputClass = `${baseFieldClass} text-text-primary`;
const selectClass = (value: string) =>
  `${baseFieldClass} ${value ? "text-text-primary" : "text-text-muted"}`;

function TagInput({
  id,
  label,
  tags,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  tags: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function addTag() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...tags, trimmed]);
    }
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className={`${inputClass} flex-1`}
        />
        <button
          type="button"
          onClick={addTag}
          className="inline-flex min-h-10 flex-shrink-0 items-center justify-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
        >
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent"
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                className="rounded-full hover:opacity-75"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfileForm({ profile }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolio_url ?? "");
  const [workAuth, setWorkAuth] = useState(profile?.work_authorization ?? "");

  const [currentTitle, setCurrentTitle] = useState(profile?.current_title ?? "");
  const [experienceLevel, setExperienceLevel] = useState(
    profile?.experience_level ?? "",
  );
  const [yearsExperience, setYearsExperience] = useState(
    profile?.years_experience != null ? String(profile.years_experience) : "",
  );
  const [educationTrack, setEducationTrack] = useState<EducationTrack | "">(
    profile?.education_track ?? "",
  );
  const [seekingInternship, setSeekingInternship] = useState(
    profile?.seeking_internship ?? false,
  );
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? []);
  const [industries, setIndustries] = useState<string[]>(
    profile?.industries ?? [],
  );

  const [workEntries, setWorkEntries] = useState<WorkExperienceEntry[]>(
    profile?.work_experience?.length
      ? profile.work_experience.slice(0, 3).map((e) => ({
          company: e.company,
          title: e.title,
          start_date: e.start_date,
          end_date: e.end_date ?? "",
          is_current: e.is_current,
          responsibilities: e.responsibilities,
        }))
      : [defaultWorkEntry()],
  );

  const [degree, setDegree] = useState(profile?.education?.degree ?? "");
  const [fieldOfStudy, setFieldOfStudy] = useState(profile?.education?.field ?? "");
  const [institution, setInstitution] = useState(
    profile?.education?.institution ?? "",
  );
  const [graduationYear, setGraduationYear] = useState(
    profile?.education?.graduation_year ?? "",
  );

  const [jobTitlesSeeking, setJobTitlesSeeking] = useState<string[]>(
    profile?.job_titles_seeking ?? [],
  );
  const [remotePreference, setRemotePreference] = useState(
    profile?.remote_preference ?? "",
  );
  const [salaryExpectation, setSalaryExpectation] = useState(
    profile?.salary_expectation ?? "",
  );
  const [preferredLocations, setPreferredLocations] = useState<string[]>(
    profile?.preferred_locations ?? [],
  );
  const [coverLetterTone, setCoverLetterTone] = useState(
    profile?.cover_letter_tone ?? "",
  );

  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filledRolesCount = workEntries.filter(
    (entry) => entry.company.trim() || entry.title.trim(),
  ).length;
  const educationSummary = [degree, institution].filter(Boolean).join(" · ");

  function markDirty() {
    setIsDirty(true);
  }

  function updateWorkEntry(
    index: number,
    patch: Partial<WorkExperienceEntry>,
  ) {
    markDirty();
    setWorkEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await saveProfile({
        fullName,
        phone,
        location,
        portfolioUrl,
        workAuth,
        currentTitle,
        experienceLevel,
        yearsExperience,
        educationTrack,
        seekingInternship,
        skills,
        industries,
        workEntries,
        degree,
        fieldOfStudy,
        institution,
        graduationYear,
        jobTitlesSeeking,
        remotePreference,
        salaryExpectation,
        preferredLocations,
        coverLetterTone,
      });

      if (!result.success) {
        setError(result.error ?? "Failed to save profile.");
        return;
      }

      setIsDirty(false);
      showToast({ message: "Profile saved", tone: "success" });
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:rounded-[22px] sm:p-6"
    >
      {/* Always-Visible Essentials */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0">
            <label htmlFor="fullName" className="sr-only">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                markDirty();
              }}
              placeholder="Full name"
              className={inputClass}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="location" className="sr-only">
              Location (Netherlands)
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                markDirty();
              }}
              placeholder="Location (e.g. Amsterdam)"
              className={inputClass}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="currentTitle" className="sr-only">
              Current Role or Study
            </label>
            <input
              id="currentTitle"
              type="text"
              value={currentTitle}
              onChange={(e) => {
                setCurrentTitle(e.target.value);
                markDirty();
              }}
              placeholder="Current role or study"
              className={inputClass}
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="educationTrack" className="sr-only">
              Education Track (NL)
            </label>
            <select
              id="educationTrack"
              value={educationTrack}
              onChange={(e) => {
                setEducationTrack(e.target.value as EducationTrack | "");
                markDirty();
              }}
              className={selectClass(educationTrack)}
            >
              <option value="" disabled>
                Education track (MBO / HBO / WO)
              </option>
              {EDUCATION_TRACKS.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="text-text-primary"
                >
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <HapticBox
          className="relative inline-flex w-full sm:w-auto"
          overlayClassName="rounded-full"
          onTap={() => {
            triggerNavFeedback();
            setSeekingInternship((prev) => !prev);
            markDirty();
          }}
        >
          <button
            type="button"
            aria-pressed={seekingInternship}
            onClick={() => {
              triggerNavFeedback();
              setSeekingInternship((prev) => !prev);
              markDirty();
            }}
            className={`inline-flex min-h-10 w-full items-center justify-center rounded-full border px-4 py-2 text-sm font-medium transition-colors sm:w-auto ${
              seekingInternship
                ? "border-accent/40 bg-accent-light text-accent"
                : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
            }`}
          >
            {seekingInternship ? "✓ " : ""}Looking for an internship (Stage)
          </button>
        </HapticBox>

        <div className="grid grid-cols-1 gap-3.5 sm:gap-4">
          <TagInput
            id="jobTitlesSeeking"
            label="Job Titles Seeking"
            tags={jobTitlesSeeking}
            placeholder="Job titles seeking (e.g. Marketing Stage)"
            onChange={(next) => {
              setJobTitlesSeeking(next);
              markDirty();
            }}
          />
          <TagInput
            id="skills"
            label="Skills"
            tags={skills}
            placeholder="Skills (e.g. TypeScript)"
            onChange={(next) => {
              setSkills(next);
              markDirty();
            }}
          />
        </div>
      </section>

      {/* Collapsible Optional Drawers — hairline separated */}
      <div className="mt-6 divide-y divide-border/70 border-t border-border/70">
        {/* Drawer 1: Work Experience */}
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-medium text-text-primary transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
            <span>Work Experience</span>
            <span className="flex items-center gap-2 text-xs font-normal text-text-muted">
              {filledRolesCount > 0 && (
                <span>
                  {filledRolesCount}{" "}
                  {filledRolesCount === 1 ? "role" : "roles"}
                </span>
              )}
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </span>
          </summary>

          <div className="pb-4 pt-1">
            {workEntries.length < 3 && (
              <div className="mb-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setWorkEntries((prev) => [...prev, defaultWorkEntry()]);
                    markDirty();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Role
                </button>
              </div>
            )}

            <div className="divide-y divide-border/60">
              {workEntries.map((entry, idx) => (
                <div
                  key={idx}
                  className="space-y-3.5 py-4 first:pt-1 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-text-secondary">
                      Role {idx + 1}
                    </span>
                    {workEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setWorkEntries((prev) =>
                            prev.filter((_, i) => i !== idx),
                          );
                          markDirty();
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-text-muted transition-colors hover:bg-surface-secondary hover:text-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                    <div className="min-w-0">
                      <label htmlFor={`work-${idx}-company`} className="sr-only">
                        Company
                      </label>
                      <input
                        id={`work-${idx}-company`}
                        type="text"
                        value={entry.company}
                        onChange={(e) =>
                          updateWorkEntry(idx, { company: e.target.value })
                        }
                        placeholder="Company"
                        className={inputClass}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`work-${idx}-title`} className="sr-only">
                        Job Title
                      </label>
                      <input
                        id={`work-${idx}-title`}
                        type="text"
                        value={entry.title}
                        onChange={(e) =>
                          updateWorkEntry(idx, { title: e.target.value })
                        }
                        placeholder="Job title"
                        className={inputClass}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`work-${idx}-start`} className="sr-only">
                        Start Date
                      </label>
                      <input
                        id={`work-${idx}-start`}
                        type="text"
                        value={entry.start_date}
                        onChange={(e) =>
                          updateWorkEntry(idx, { start_date: e.target.value })
                        }
                        placeholder="Start (e.g. Sep 2024)"
                        className={inputClass}
                      />
                    </div>
                    <div className="min-w-0">
                      <label htmlFor={`work-${idx}-end`} className="sr-only">
                        End Date
                      </label>
                      <input
                        id={`work-${idx}-end`}
                        type="text"
                        disabled={entry.is_current}
                        value={entry.is_current ? "" : entry.end_date}
                        onChange={(e) =>
                          updateWorkEntry(idx, { end_date: e.target.value })
                        }
                        placeholder={
                          entry.is_current ? "Present" : "End (e.g. Jun 2025)"
                        }
                        className={`${
                          entry.is_current
                            ? `${baseFieldClass} bg-surface-tertiary text-text-muted`
                            : inputClass
                        }`}
                      />
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={entry.is_current}
                      onChange={(e) =>
                        updateWorkEntry(idx, { is_current: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-border accent-[var(--color-accent)]"
                    />
                    Currently working here
                  </label>

                  <div className="min-w-0">
                    <label
                      htmlFor={`work-${idx}-responsibilities`}
                      className="sr-only"
                    >
                      Key Responsibilities
                    </label>
                    <textarea
                      id={`work-${idx}-responsibilities`}
                      rows={3}
                      value={entry.responsibilities}
                      onChange={(e) =>
                        updateWorkEntry(idx, {
                          responsibilities: e.target.value,
                        })
                      }
                      placeholder="Key responsibilities..."
                      className={`${inputClass} min-h-[104px] resize-none`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </details>

        {/* Drawer 2: Education */}
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-medium text-text-primary transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
            <span>Education</span>
            <span className="flex max-w-[55%] items-center gap-2 text-xs font-normal text-text-muted">
              {educationSummary && (
                <span className="truncate">{educationSummary}</span>
              )}
              <ChevronDown className="h-4 w-4 flex-shrink-0 transition-transform group-open:rotate-180" />
            </span>
          </summary>

          <div className="grid grid-cols-1 gap-3.5 pb-4 pt-2 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <label htmlFor="degree" className="sr-only">
                Highest Degree
              </label>
              <select
                id="degree"
                value={degree}
                onChange={(e) => {
                  setDegree(e.target.value);
                  markDirty();
                }}
                className={selectClass(degree)}
              >
                <option value="" disabled>
                  Highest degree
                </option>
                {DEGREE_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="text-text-primary"
                  >
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-0">
              <label htmlFor="fieldOfStudy" className="sr-only">
                Field of Study
              </label>
              <input
                id="fieldOfStudy"
                type="text"
                value={fieldOfStudy}
                onChange={(e) => {
                  setFieldOfStudy(e.target.value);
                  markDirty();
                }}
                placeholder="Field of study"
                className={inputClass}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="institution" className="sr-only">
                School or University
              </label>
              <input
                id="institution"
                type="text"
                value={institution}
                onChange={(e) => {
                  setInstitution(e.target.value);
                  markDirty();
                }}
                placeholder="School or university"
                className={inputClass}
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="graduationYear" className="sr-only">
                Graduation Year
              </label>
              <input
                id="graduationYear"
                type="text"
                value={graduationYear}
                onChange={(e) => {
                  setGraduationYear(e.target.value);
                  markDirty();
                }}
                placeholder="Graduation year"
                className={inputClass}
              />
            </div>
          </div>
        </details>

        {/* Drawer 3: Contact & Preferences */}
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-sm font-medium text-text-primary transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
            <span>Contact &amp; Preferences</span>
            <ChevronDown className="h-4 w-4 text-text-muted transition-transform group-open:rotate-180" />
          </summary>

          <div className="space-y-4 pb-4 pt-2">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <div className="min-w-0">
                <label htmlFor="email" className="sr-only">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={profile?.email ?? ""}
                  placeholder="Email"
                  disabled
                  className={`${baseFieldClass} bg-surface-secondary text-text-muted`}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="phone" className="sr-only">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    markDirty();
                  }}
                  placeholder="Phone (+31 6 ...)"
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="portfolioUrl" className="sr-only">
                  Portfolio or Website URL
                </label>
                <input
                  id="portfolioUrl"
                  type="text"
                  inputMode="url"
                  value={portfolioUrl}
                  onChange={(e) => {
                    setPortfolioUrl(e.target.value);
                    markDirty();
                  }}
                  onBlur={() => {
                    const trimmed = portfolioUrl.trim();
                    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
                      setPortfolioUrl(`https://${trimmed}`);
                      markDirty();
                    }
                  }}
                  placeholder="Portfolio or website URL"
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="workAuth" className="sr-only">
                  Work Authorization (NL / EU)
                </label>
                <select
                  id="workAuth"
                  value={workAuth}
                  onChange={(e) => {
                    setWorkAuth(e.target.value);
                    markDirty();
                  }}
                  className={selectClass(workAuth)}
                >
                  <option value="" disabled>
                    Work authorization (NL / EU)
                  </option>
                  {WORK_AUTH_OPTIONS.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="text-text-primary"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="experienceLevel" className="sr-only">
                  Experience Level
                </label>
                <select
                  id="experienceLevel"
                  value={experienceLevel}
                  onChange={(e) => {
                    setExperienceLevel(e.target.value);
                    markDirty();
                  }}
                  className={selectClass(experienceLevel)}
                >
                  <option value="" disabled>
                    Experience level
                  </option>
                  {EXPERIENCE_LEVELS.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="text-text-primary"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="yearsExperience" className="sr-only">
                  Years of Experience
                </label>
                <input
                  id="yearsExperience"
                  type="number"
                  min={0}
                  max={60}
                  value={yearsExperience}
                  onChange={(e) => {
                    setYearsExperience(e.target.value);
                    markDirty();
                  }}
                  placeholder="Years of experience"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <TagInput
                id="industries"
                label="Industries"
                tags={industries}
                placeholder="Industries (e.g. Tech)"
                onChange={(next) => {
                  setIndustries(next);
                  markDirty();
                }}
              />
              <TagInput
                id="preferredLocations"
                label="Preferred Cities (NL)"
                tags={preferredLocations}
                placeholder="Preferred cities (e.g. Amsterdam)"
                onChange={(next) => {
                  setPreferredLocations(next);
                  markDirty();
                }}
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
              <div className="min-w-0">
                <label htmlFor="remotePreference" className="sr-only">
                  Remote Preference
                </label>
                <select
                  id="remotePreference"
                  value={remotePreference}
                  onChange={(e) => {
                    setRemotePreference(e.target.value);
                    markDirty();
                  }}
                  className={selectClass(remotePreference)}
                >
                  <option value="" disabled>
                    Remote preference
                  </option>
                  {REMOTE_OPTIONS.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="text-text-primary"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="salaryExpectation" className="sr-only">
                  Salary or Stage Stipend
                </label>
                <input
                  id="salaryExpectation"
                  type="text"
                  value={salaryExpectation}
                  onChange={(e) => {
                    setSalaryExpectation(e.target.value);
                    markDirty();
                  }}
                  placeholder="Salary / stage stipend (€500/mo)"
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="coverLetterTone" className="sr-only">
                  Cover Letter Tone
                </label>
                <select
                  id="coverLetterTone"
                  value={coverLetterTone}
                  onChange={(e) => {
                    setCoverLetterTone(e.target.value);
                    markDirty();
                  }}
                  className={selectClass(coverLetterTone)}
                >
                  <option value="" disabled>
                    Cover letter tone
                  </option>
                  {TONE_OPTIONS.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="text-text-primary"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </details>
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 border-t border-border/70 pt-5">
        <HapticBox
          className="relative inline-flex w-full sm:w-auto"
          overlayClassName="rounded-full"
          disabled={isPending}
          onTap={() => {
            triggerNavFeedback();
            formRef.current?.requestSubmit();
          }}
        >
          <button
            type="submit"
            disabled={isPending}
            onClick={() => triggerNavFeedback()}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface-secondary px-6 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-tertiary disabled:opacity-60 sm:w-auto"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </button>
        </HapticBox>
        {error && <p className="text-center text-sm text-error">{error}</p>}
      </div>

      {isDirty && (
        <div className="fixed bottom-[calc(7.25rem+env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 md:bottom-24">
          <div className="glass-dock animate-fg-fade rounded-full border border-accent/25 p-1">
            <HapticBox
              className="relative inline-flex"
              overlayClassName="rounded-full"
              disabled={isPending}
              onTap={() => {
                triggerNavFeedback();
                formRef.current?.requestSubmit();
              }}
            >
              <button
                type="submit"
                disabled={isPending}
                onClick={() => triggerNavFeedback()}
                className="inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-foreground shadow-card transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </button>
            </HapticBox>
          </div>
        </div>
      )}
    </form>
  );
}
