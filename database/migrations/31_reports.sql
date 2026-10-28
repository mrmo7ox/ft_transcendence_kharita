CREATE TABLE IF NOT EXISTS reports (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  email VARCHAR(255) NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'other' CHECK (category IN ('bug','wrong_info','missing_info','ux','other')),
  source_url TEXT,
  user_agent TEXT,
  title             VARCHAR(255) NOT NULL,
  content           TEXT NOT NULL,
  status            VARCHAR(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','fixed')),
  assigned_admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  resolution_note   TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at       TIMESTAMPTZ
);

CREATE INDEX idx_reports_open ON reports (created_at DESC) WHERE status IN ('new','in_progress');
CREATE INDEX idx_reports_assigned ON reports (assigned_admin_id) WHERE status = 'in_progress';