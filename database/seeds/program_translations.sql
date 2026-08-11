INSERT INTO program_translations (program_id, locale, name) VALUES
  (
    '60000000-0000-0000-0000-000000000001',
    'FR',
    'Cycle Ingénieur Génie Informatique'
  ),
  (
    '60000000-0000-0000-0000-000000000001',
    'EN',
    'Computer Engineering Program'
  ),
  (
    '60000000-0000-0000-0000-000000000001',
    'AR',
    'شعبة هندسة المعلوميات'
  ),

  (
    '60000000-0000-0000-0000-000000000002',
    'FR',
    'Master en Finance et Marchés'
  ),
  (
    '60000000-0000-0000-0000-000000000002',
    'EN',
    'Master in Finance and Markets'
  ),
  (
    '60000000-0000-0000-0000-000000000002',
    'AR',
    'ماستر في المالية والأسواق'
  ),

  (
    '60000000-0000-0000-0000-000000000003',
    'FR',
    'Doctorat en Sciences de la Vie'
  ),
  (
    '60000000-0000-0000-0000-000000000003',
    'EN',
    'PhD in Life Sciences'
  ),
  (
    '60000000-0000-0000-0000-000000000003',
    'AR',
    'دكتوراه في علوم الحياة'
  )
ON CONFLICT (program_id, locale) DO NOTHING;