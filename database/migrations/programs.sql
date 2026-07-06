CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  diploma_type diploma_type NOT NULL,
  years_of_study smallint NOT NULL,
  monthly_subscription numeric(10,2),
  max_age smallint,
  bac_validity_years smallint DEFAULT 0,
  entrance_grade numeric(4,2) DEFAULT 10.00,
  has_concours boolean NOT NULL DEFAULT false,
  diploma_recognition_abroad_status diploma_recognition_type,
  diploma_recognition_morocco_status diploma_recognition_type,
  is_approved boolean NOT NULL DEFAULT false,
  registration_start_date date,
  registration_end_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT programs_registration_dates_check
    CHECK (registration_end_date IS NULL OR registration_end_date > registration_start_date)
);

CREATE INDEX IF NOT EXISTS programs_university_id_idx ON programs (university_id);
CREATE INDEX IF NOT EXISTS programs_category_id_idx ON programs (category_id);
CREATE INDEX IF NOT EXISTS programs_diploma_type_idx ON programs (diploma_type);
CREATE INDEX IF NOT EXISTS programs_registration_dates_idx
  ON programs (registration_start_date, registration_end_date);
