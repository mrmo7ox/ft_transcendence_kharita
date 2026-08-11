INSERT INTO programs (
  id,
  university_id,
  category_id,
  output_diploma_id,
  title,
  years_of_study,
  monthly_subscription,
  max_age,
  has_concours,
  diploma_recognition_abroad_status,
  diploma_recognition_morocco_status,
  is_approved
) VALUES
(
  '60000000-0000-0000-0000-000000000001',
  '40000000-0000-0000-0000-000000000001',
  (SELECT id FROM categories WHERE name = 'SCIENCE_TECHNOLOGY_ENGINEERING'),
  (SELECT id FROM diplomas WHERE code = 'INGENIEUR_ETAT'),
  'Computer Engineering',
  5,
  0,
  22,
  true,
  'RECOGNIZED',
  'RECOGNIZED',
  true
),
(
  '60000000-0000-0000-0000-000000000002',
  '40000000-0000-0000-0000-000000000002',
  (SELECT id FROM categories WHERE name = 'ECONOMICS_TRADE_MANAGEMENT'),
  (SELECT id FROM diplomas WHERE code = 'MASTER_RECHERCHE'),
  'Finance and Markets',
  2,
  3500.00,
  NULL,
  false,
  'RECOGNIZED',
  'RECOGNIZED',
  true
),
(
  '60000000-0000-0000-0000-000000000003',
  '40000000-0000-0000-0000-000000000003',
  (SELECT id FROM categories WHERE name = 'SCIENCE_TECHNOLOGY_ENGINEERING'),
  (SELECT id FROM diplomas WHERE code = 'DOCTORAT'),
  'Life Sciences',
  3,
  0,
  NULL,
  true,
  'RECOGNIZED',
  'RECOGNIZED',
  true
)
ON CONFLICT (id) DO NOTHING;