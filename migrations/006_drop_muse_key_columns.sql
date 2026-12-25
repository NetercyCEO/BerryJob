ALTER TABLE public.profiles
  DROP COLUMN IF EXISTS muse_api_key_encrypted,
  DROP COLUMN IF EXISTS muse_key_hint,
  DROP COLUMN IF EXISTS muse_model;
