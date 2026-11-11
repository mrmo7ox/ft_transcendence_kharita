CREATE TABLE IF NOT EXISTS university_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  locale locale_type NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  UNIQUE (university_id, locale)
);