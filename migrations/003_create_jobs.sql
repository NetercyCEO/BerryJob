CREATE TABLE public.jobs (
  id                   uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id               uuid        REFERENCES public.agent_runs(id) ON DELETE SET NULL,
  user_id              uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  source               text        NOT NULL DEFAULT 'search',
  source_url           text,
  external_apply_url   text,
  title                text,
  company              text,
  location             text,
  salary               text,
  job_type             text,
  is_internship        boolean     NOT NULL DEFAULT false,
  accepts_mbo          text        NOT NULL DEFAULT 'unknown',
  mbo_notes            text,
  about_role           text,
  responsibilities     text[]      NOT NULL DEFAULT '{}',
  requirements         text[]      NOT NULL DEFAULT '{}',
  nice_to_have         text[]      NOT NULL DEFAULT '{}',
  benefits             text[]      NOT NULL DEFAULT '{}',
  about_company        text,
  match_score          integer,
  match_reason         text,
  matched_skills       text[]      NOT NULL DEFAULT '{}',
  missing_skills       text[]      NOT NULL DEFAULT '{}',
  cover_letter         text,
  tailored_resume_url  text,
  tailored_match_score integer,
  is_tailored          boolean     NOT NULL DEFAULT false,
  company_research     jsonb,
  application_status   text        NOT NULL DEFAULT 'new',
  applied_at           timestamptz,
  notes                text,
  found_at             timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "jobs_select_own"
  ON public.jobs FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "jobs_insert_own"
  ON public.jobs FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "jobs_update_own"
  ON public.jobs FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "jobs_delete_own"
  ON public.jobs FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);
