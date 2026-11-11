CREATE TABLE IF NOT EXISTS program_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  locale locale_type NOT NULL,
  name TEXT NOT NULL,
  UNIQUE (program_id, locale)
);