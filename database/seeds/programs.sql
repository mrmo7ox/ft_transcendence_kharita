INSERT INTO programs (
  id, university_id, category_id, diploma_type, years_of_study, monthly_subscription,
  max_age, bac_validity_years, entrance_grade, has_concours,
  diploma_recognition_abroad_status, diploma_recognition_morocco_status,
  is_approved, registration_start_date, registration_end_date
) VALUES
  (
    '60000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000001', 'INGENIEUR_DIPLOME', 5, 0,
    22, 2, 14.00, true,
    'RECOGNIZED', 'RECOGNIZED',
    true, '2026-06-01', '2026-07-31'
  ),
  (
    '60000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000003', 'MASTER', 2, 3500.00,
    NULL, 0, 12.00, false,
    'RECOGNIZED', 'RECOGNIZED',
    true, '2026-05-01', '2026-09-15'
  ),
  (
    '60000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003',
    '20000000-0000-0000-0000-000000000002', 'DOCTORAT', 3, 0,
    NULL, 0, 15.00, true,
    'RECOGNIZED', 'RECOGNIZED',
    true, '2026-04-01', '2026-06-30'
  )
ON CONFLICT (id) DO NOTHING;
