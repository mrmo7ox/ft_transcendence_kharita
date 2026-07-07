CREATE TABLE IF NOT EXISTS uni_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text varchar,
  caption text,
  image_type varchar,
  display_order integer DEFAULT 0,
  is_approved boolean NOT NULL DEFAULT true,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS uni_images_university_id_display_order_idx
  ON uni_images (university_id, display_order);
CREATE INDEX IF NOT EXISTS uni_images_university_id_idx
  ON uni_images (university_id);
CREATE INDEX IF NOT EXISTS uni_images_is_approved_idx
  ON uni_images (is_approved);