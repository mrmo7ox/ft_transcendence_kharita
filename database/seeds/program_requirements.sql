INSERT INTO program_requirements (
  program_id,
  required_diploma_id,
  min_grade,
  max_years_since_graduation,
  requirement_group
) VALUES
  (
    '60000000-0000-0000-0000-000000000001',
    (SELECT id FROM diplomas WHERE code = 'BAC_SC_MATH_A'),
    14.00,
    2,
    1
  ),
  (
    '60000000-0000-0000-0000-000000000002',
    (SELECT id FROM diplomas WHERE code = 'LICENCE_FONDAMENTALE'),
    12.00,
    NULL,
    1
  ),
  (
    '60000000-0000-0000-0000-000000000003',
    (SELECT id FROM diplomas WHERE code = 'MASTER_RECHERCHE'),
    15.00,
    NULL,
    1
  )
ON CONFLICT (program_id, required_diploma_id) DO NOTHING;