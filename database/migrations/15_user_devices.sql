CREATE TABLE IF NOT EXISTS user_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id text NOT NULL,
  device_name text,
  device_identifier_hash TEXT UNIQUE,
  user_agent text,
  ip_address inet,
  last_used_at timestamptz NOT NULL DEFAULT now(),
  is_trusted boolean NOT NULL DEFAULT false,
  trusted_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
