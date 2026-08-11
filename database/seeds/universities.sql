INSERT INTO universities ( id, type, is_approved, internat_available, bourse_available, abreviation ) VALUES
  ('40000000-0000-0000-0000-000000000001', 'PUBLIC', true, true, true, 'ENSA'),
  ('40000000-0000-0000-0000-000000000002', 'PRIVATE', true, false, false, 'UIR'),
  ('40000000-0000-0000-0000-000000000003', 'SEMI_PUBLIC', true, true, true, 'UM6P')
ON CONFLICT (id) DO NOTHING;