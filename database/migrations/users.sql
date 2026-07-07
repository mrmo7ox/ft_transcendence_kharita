CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name varchar NOT NULL,
  last_name varchar NOT NULL,
  role user_type NOT NULL DEFAULT 'USER',
  email varchar,
  password_hash varchar,
  auth_provider auth_provider_type NOT NULL DEFAULT 'LOCAL',
  google_id varchar,
  age smallint,

  school_level school_level_type,
  filiere_id UUID REFERENCES filieres(id) ON DELETE SET NULL,
  degree diploma_type DEFAULT 'BAC',
  bac_year smallint,
  bac_grade numeric(4,2),
  regional_note numeric(4,2),
  national_note numeric(4,2),
  controle_continue_note numeric(4,2),
  is_dropout boolean DEFAULT false,

  can_afford_private_school boolean NOT NULL DEFAULT false,
  max_private_school_budget integer DEFAULT 0,

  profile_pic text,
  two_factor_secret varchar,
  is_2fa_enabled boolean NOT NULL DEFAULT false,
  pending_2fa_code varchar,
  pending_2fa_expires_at timestamptz,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT users_auth_provider_check CHECK (
    (auth_provider = 'LOCAL' AND password_hash IS NOT NULL AND google_id IS NULL) OR
    (auth_provider = 'GOOGLE' AND google_id IS NOT NULL AND password_hash IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS users_filiere_id_idx ON users (filiere_id);
CREATE INDEX IF NOT EXISTS users_school_level_idx ON users (school_level);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uidx ON users (email) WHERE email IS NOT NULL;
