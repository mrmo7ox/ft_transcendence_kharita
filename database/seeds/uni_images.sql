INSERT INTO uni_images (university_id, image_url, alt_text, caption, image_type, display_order, is_approved, uploaded_by)
VALUES
  ('40000000-0000-0000-0000-000000000001', 'https://example.com/img/ensa-campus1.jpg', 'ENSA campus main building', 'Main building', 'campus', 0, true, '70000000-0000-0000-0000-000000000001'),
  ('40000000-0000-0000-0000-000000000001', 'https://example.com/img/ensa-library.jpg', 'ENSA library', 'Library', 'library', 1, true, '70000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;
