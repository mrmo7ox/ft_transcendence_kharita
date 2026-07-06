CREATE TABLE IF NOT EXISTS program_allowed_filieres (
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  filiere_id UUID NOT NULL REFERENCES filieres(id) ON DELETE RESTRICT,

  PRIMARY KEY (program_id, filiere_id)
);
