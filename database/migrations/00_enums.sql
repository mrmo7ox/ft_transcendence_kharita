-- ---------------------------------------------------------------------------
-- EXTENSIONS
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------------
-- ENUMS
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE university_type AS ENUM ('PUBLIC', 'SEMI_PUBLIC', 'PRIVATE');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE diploma_recognition_type AS ENUM ('RECOGNIZED', 'EVALUATION_REQUIRED', 'NOT_RECOGNIZED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE diploma_type AS ENUM (
    -- Pre-University
    'BAC',

    -- Bac +2 (Short/Technical Cycles)
    'DEUG',
    'DEUST', -- Specifically for FSTs
    'DUT',
    'BTS',

    -- Bac +3 (Bachelor Level)
    'LICENCE',
    'LICENCE_PRO',

    -- Bac +5 (Master's & Business/Engineering Degrees)
    'MASTER',
    'MASTER_SPECIALISE',
    'INGENIEUR_DIPLOME',
    'DENCG', -- ENCG Business/Management Diploma

    -- Doctorate & Medical Levels
    'DOCTORAT',
    'DOCTORAT_MEDECINE',
    'DOCTORAT_PHARMACIE'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE school_level_type AS ENUM ('MIDDLE_SCHOOL', 'HIGH_SCHOOL');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE user_type AS ENUM ('SUPERADMIN', 'ADMIN', 'USER'); -- 'UNI_ADMIN'
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;


DO $$ BEGIN
  CREATE TYPE auth_provider_type AS ENUM ('LOCAL', 'GOOGLE');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE locale_type AS ENUM ('EN', 'FR', 'AR');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE notification_category AS ENUM (
    'USER_ADD_UNIVERSITY',
    'USER_ADD_PROGRAM',
    'USER_REPORT_ISSUE',
    'ADMIN_APPROVE_UNIVERSITY',
    'ADMIN_DECLINE_UNIVERSITY',
    'ADMIN_APPROVE_PROGRAM',
    'ADMIN_DECLINE_PROGRAM'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;