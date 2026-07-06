INSERT INTO universities (id, type, logo_url, is_approved, internat_available, bourse_available, abreviation) VALUES
  ('40000000-0000-0000-0000-000000000001', 'PUBLIC', 'https://example.com/logos/ensa.png', true, true, true, 'ENSA'),
  ('40000000-0000-0000-0000-000000000002', 'PRIVATE', 'https://example.com/logos/uir.png', true, false, false, 'UIR'),
  ('40000000-0000-0000-0000-000000000003', 'SEMI_PUBLIC', 'https://example.com/logos/um6p.png', true, true, true, 'UM6P')
ON CONFLICT (id) DO NOTHING;
