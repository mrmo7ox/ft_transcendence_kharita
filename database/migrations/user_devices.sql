CREATE TABLE IF NOT EXISTS user_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id varchar NOT NULL,
  device_name varchar,
  user_agent text,
  ip_address inet,
  last_used_at timestamptz NOT NULL DEFAULT now(),
  is_trusted boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS user_devices_user_id_device_id_uidx
  ON user_devices (user_id, device_id);
CREATE INDEX IF NOT EXISTS user_devices_user_id_idx ON user_devices (user_id);
CREATE INDEX IF NOT EXISTS user_devices_last_used_at_idx ON user_devices (last_used_at);