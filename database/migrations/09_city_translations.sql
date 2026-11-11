CREATE TABLE IF NOT EXISTS city_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  locale locale_type NOT NULL,
  name TEXT NOT NULL,
  region TEXT,
  UNIQUE (city_id, locale)
);