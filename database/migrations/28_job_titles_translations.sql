CREATE TABLE IF NOT EXISTS job_titles_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_title_id UUID NOT NULL REFERENCES job_titles(id) ON DELETE CASCADE,
  locale locale_type NOT NULL,
  title TEXT NOT NULL,
  UNIQUE (job_title_id, locale),
  UNIQUE (locale, title)
);