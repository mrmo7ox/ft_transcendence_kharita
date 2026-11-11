CREATE TABLE IF NOT EXISTS university_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  address text,
  website text,
  longitude NUMERIC(9,6),
  latitude NUMERIC(9,6),
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (university_id, city_id)
);