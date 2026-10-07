CREATE TABLE IF NOT EXISTS requests (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title          VARCHAR(255) NOT NULL,
  content        TEXT NOT NULL,
  status         VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  fulfilled      BOOLEAN NOT NULL DEFAULT FALSE,
  fulfilled_by   UUID REFERENCES users(id) ON DELETE SET NULL,
  admin_message  TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  fulfilled_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_requests_unfulfilled
  ON requests (created_at DESC) WHERE fulfilled = FALSE;
CREATE INDEX IF NOT EXISTS idx_requests_user
  ON requests (user_id, created_at DESC);

