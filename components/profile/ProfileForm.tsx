"use client";

import { useRef, useState, useTransition } from "react";
import { ChevronDown, Loader2, Plus, Trash2, X } from "lucide-react";

import { saveProfile, type WorkExperienceEntry } from "@/actions/profile";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback, triggerSuccessFeedback } from "@/lib/feedback";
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

const inputClass =
  "block box-border w-full min-w-0 max-w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm leading-5 text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
const labelClass =
  "text-xs font-medium uppercase tracking-wide text-text-secondary";

function TagInput({
  id,
  label,
  tags,
  placeholder,
  helper,
  onChange,
}: {
  id: string;
  label: string;
  tags: string[];
  placeholder: string;
  helper?: string;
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
      <label htmlFor={id} className={labelClass}>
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
          className="inline-flex min-h-10 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
        >
          Add
        </button>
      </div>
      {helper && <p className="text-xs text-text-muted">{helper}</p>}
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
                className="hover:opacity-75"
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
    profile?.cover_letter_tone ?? "Professional",
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const filledRolesCount = workEntries.filter(
    (entry) => entry.company.trim() || entry.title.trim(),
  ).length;
  const educationSummary = [degree, institution].filter(Boolean).join(" · ");

  function updateWorkEntry(
    index: number,
    patch: Partial<WorkExperienceEntry>,
  ) {
    setWorkEntries((prev) =>
      prev.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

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

      setSuccess(true);
      triggerSuccessFeedback();
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border px-4 py-4 sm:px-6 sm:py-5">
        <h2 className="text-base font-semibold leading-6 text-text-primary">
          Your Essentials
        </h2>
      </div>

      <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
        {/* Always-Visible Essentials */}
        <section className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="fullName" className={labelClass}>
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jan de Vries"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="location" className={labelClass}>
                Location (Netherlands)
              </label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Amsterdam, Netherlands"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="currentTitle" className={labelClass}>
                Current Role or Study
              </label>
              <input
                id="currentTitle"
                type="text"
                value={currentTitle}
                onChange={(e) => setCurrentTitle(e.target.value)}
                placeholder="Marketing Student"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="educationTrack" className={labelClass}>
                Education Track (NL)
              </label>
              <select
                id="educationTrack"
                value={educationTrack}
                onChange={(e) =>
                  setEducationTrack(e.target.value as EducationTrack | "")
                }
                className={inputClass}
              >
                <option value="">Select track...</option>
                {EDUCATION_TRACKS.map((opt) => (
                  <option key={opt} value={opt}>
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
            }}
          >
            <button
              type="button"
              aria-pressed={seekingInternship}
              onClick={() => {
                triggerNavFeedback();
                setSeekingInternship((prev) => !prev);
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

          <div className="grid grid-cols-1 gap-4">
            <TagInput
              id="jobTitlesSeeking"
              label="Job Titles Seeking"
              tags={jobTitlesSeeking}
              placeholder="e.g. Marketing Stage, Frontend Developer"
              helper="Shown as quick suggestions on Find Jobs."
              onChange={setJobTitlesSeeking}
            />
            <TagInput
              id="skills"
              label="Skills"
              tags={skills}
              placeholder="Add a skill (e.g. Social Media, TypeScript)"
              onChange={setSkills}
            />
          </div>
        </section>

        {/* Collapsible Optional Drawers */}
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface-secondary/50">
          {/* Drawer 1: Work Experience */}
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary [&::-webkit-details-marker]:hidden">
              <span>Work Experience</span>
              <span className="flex items-center gap-2 text-xs font-normal text-text-muted">
                {filledRolesCount > 0
                  ? `${filledRolesCount} ${filledRolesCount === 1 ? "role" : "roles"}`
                  : "Optional"}
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </span>
            </summary>

            <div className="space-y-4 border-t border-border bg-surface p-3 sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-text-muted">
                  Add up to 3 recent roles or internships.
                </p>
                {workEntries.length < 3 && (
                  <button
                    type="button"
                    onClick={() =>
                      setWorkEntries((prev) => [...prev, defaultWorkEntry()])
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Role
                  </button>
                )}
              </div>

              {workEntries.map((entry, idx) => (
                <div
                  key={idx}
                  className="space-y-4 rounded-xl border border-border/80 bg-surface-secondary/70 p-3 sm:p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      Role {idx + 1}
                    </span>
                    {workEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setWorkEntries((prev) =>
                            prev.filter((_, i) => i !== idx),
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass}>Company Name</label>
                      <input
                        type="text"
                        value={entry.company}
                        onChange={(e) =>
                          updateWorkEntry(idx, { company: e.target.value })
                        }
                        placeholder="Coolblue"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass}>Job Title</label>
                      <input
                        type="text"
                        value={entry.title}
                        onChange={(e) =>
                          updateWorkEntry(idx, { title: e.target.value })
                        }
                        placeholder="IT Support Intern"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass}>Start Date</label>
                      <input
                        type="text"
                        value={entry.start_date}
                        onChange={(e) =>
                          updateWorkEntry(idx, { start_date: e.target.value })
                        }
                        placeholder="Sep 2024"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className={labelClass}>End Date</label>
                      <input
                        type="text"
                        disabled={entry.is_current}
                        value={entry.is_current ? "" : entry.end_date}
                        onChange={(e) =>
                          updateWorkEntry(idx, { end_date: e.target.value })
                        }
                        placeholder={entry.is_current ? "Present" : "Jun 2025"}
                        className={`${inputClass} ${entry.is_current ? "bg-surface-tertiary text-text-muted" : ""}`}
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

                  <div className="flex flex-col gap-1.5">
                    <label className={labelClass}>Key Responsibilities</label>
                    <textarea
                      rows={3}
                      value={entry.responsibilities}
                      onChange={(e) =>
                        updateWorkEntry(idx, {
                          responsibilities: e.target.value,
                        })
                      }
                      placeholder="Summarize your tasks, projects, and results..."
                      className={`${inputClass} min-h-[104px] resize-none`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </details>

          {/* Drawer 2: Education */}
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary [&::-webkit-details-marker]:hidden">
              <span>Education</span>
              <span className="flex max-w-[55%] items-center gap-2 text-xs font-normal text-text-muted">
                <span className="truncate">
                  {educationSummary || "Optional"}
                </span>
                <ChevronDown className="h-4 w-4 flex-shrink-0 transition-transform group-open:rotate-180" />
              </span>
            </summary>

            <div className="grid grid-cols-1 gap-4 border-t border-border bg-surface p-3 sm:grid-cols-2 sm:p-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="degree" className={labelClass}>
                  Highest Degree
                </label>
                <select
                  id="degree"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select degree...</option>
                  {DEGREE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="fieldOfStudy" className={labelClass}>
                  Field of Study
                </label>
                <input
                  id="fieldOfStudy"
                  type="text"
                  value={fieldOfStudy}
                  onChange={(e) => setFieldOfStudy(e.target.value)}
                  placeholder="Software Development"
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="institution" className={labelClass}>
                  Institution Name
                </label>
                <input
                  id="institution"
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="ROC van Amsterdam"
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="graduationYear" className={labelClass}>
                  Graduation Year
                </label>
                <input
                  id="graduationYear"
                  type="text"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="2027"
                  className={inputClass}
                />
              </div>
            </div>
          </details>

          {/* Drawer 3: Contact & Preferences */}
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary [&::-webkit-details-marker]:hidden">
              <span>Contact &amp; Preferences</span>
              <span className="flex items-center gap-2 text-xs font-normal text-text-muted">
                Phone, link, salary &amp; tone
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </span>
            </summary>

            <div className="space-y-4 border-t border-border bg-surface p-3 sm:p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={profile?.email ?? ""}
                    disabled
                    className={`${inputClass} bg-surface-secondary text-text-muted`}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+31 6 1234 5678"
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="portfolioUrl" className={labelClass}>
                    Portfolio / Website URL
                  </label>
                  <input
                    id="portfolioUrl"
                    type="text"
                    inputMode="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    onBlur={() => {
                      const trimmed = portfolioUrl.trim();
                      if (trimmed && !/^https?:\/\//i.test(trimmed)) {
                        setPortfolioUrl(`https://${trimmed}`);
                      }
                    }}
                    placeholder="github.com/username or https://your-site.com"
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="workAuth" className={labelClass}>
                    Work Authorization (NL / EU)
                  </label>
                  <select
                    id="workAuth"
                    value={workAuth}
                    onChange={(e) => setWorkAuth(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select authorization...</option>
                    {WORK_AUTH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="experienceLevel" className={labelClass}>
                    Experience Level
                  </label>
                  <select
                    id="experienceLevel"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select level...</option>
                    {EXPERIENCE_LEVELS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="yearsExperience" className={labelClass}>
                    Years of Experience
                  </label>
                  <input
                    id="yearsExperience"
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TagInput
                  id="industries"
                  label="Industries"
                  tags={industries}
                  placeholder="e.g. Logistics, Tech"
                  onChange={setIndustries}
                />
                <TagInput
                  id="preferredLocations"
                  label="Preferred Locations (NL)"
                  tags={preferredLocations}
                  placeholder="e.g. Amsterdam, Utrecht"
                  onChange={setPreferredLocations}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="remotePreference" className={labelClass}>
                    Remote Preference
                  </label>
                  <select
                    id="remotePreference"
                    value={remotePreference}
                    onChange={(e) => setRemotePreference(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select preference...</option>
                    {REMOTE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="salaryExpectation" className={labelClass}>
                    Salary / Stage Stipend
                  </label>
                  <input
                    id="salaryExpectation"
                    type="text"
                    value={salaryExpectation}
                    onChange={(e) => setSalaryExpectation(e.target.value)}
                    placeholder="€500/mo stage"
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="coverLetterTone" className={labelClass}>
                    Cover Letter Tone
                  </label>
                  <select
                    id="coverLetterTone"
                    value={coverLetterTone}
                    onChange={(e) => setCoverLetterTone(e.target.value)}
                    className={inputClass}
                  >
                    {TONE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border bg-surface-secondary px-5 py-4 sm:px-6">
        <HapticBox
          className="relative block w-full"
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
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </HapticBox>
        {error && <p className="text-center text-sm text-error">{error}</p>}
        {success && (
          <p className="text-center text-sm text-success">
            Profile saved successfully.
          </p>
        )}
      </div>
    </form>
  );
}
