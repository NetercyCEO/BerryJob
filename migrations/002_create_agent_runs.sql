CREATE TABLE public.agent_runs (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status             text        NOT NULL DEFAULT 'running',
  job_title_searched text,
  location_searched  text,
  internship_only    boolean     NOT NULL DEFAULT false,
  mbo_only           boolean     NOT NULL DEFAULT false,
  jobs_found         integer     NOT NULL DEFAULT 0,
  started_at         timestamptz NOT NULL DEFAULT now(),
  completed_at       timestamptz
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_runs TO authenticated;

ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "agent_runs_select_own"
  ON public.agent_runs FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "agent_runs_insert_own"
  ON public.agent_runs FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "agent_runs_update_own"
  ON public.agent_runs FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "agent_runs_delete_own"
  ON public.agent_runs FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);
