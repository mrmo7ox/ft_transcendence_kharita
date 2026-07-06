CREATE TABLE IF NOT EXISTS filiere_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filiere_id UUID NOT NULL REFERENCES filieres(id) ON DELETE CASCADE,
  locale locale_type NOT NULL,
  name varchar NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS filiere_translations_filiere_id_locale_uidx
  ON filiere_translations (filiere_id, locale);
