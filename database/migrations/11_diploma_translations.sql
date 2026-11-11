CREATE TABLE IF NOT EXISTS diploma_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  diploma_id UUID NOT NULL REFERENCES diplomas(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  locale locale_type NOT NULL,
  UNIQUE (diploma_id, locale)
);