INSERT INTO program_translations (program_id, locale, name, concours_steps) VALUES
  ('60000000-0000-0000-0000-000000000001', 'FR', 'Cycle Ingénieur Génie Informatique', 'Étape 1: Dossier. Étape 2: Écrit. Étape 3: Oral.'),
  ('60000000-0000-0000-0000-000000000001', 'EN', 'Computer Engineering Program', 'Step 1: Application. Step 2: Written exam. Step 3: Interview.'),
  ('60000000-0000-0000-0000-000000000001', 'AR', 'شعبة هندسة المعلوميات', 'المرحلة 1: الملف. المرحلة 2: الكتابي. المرحلة 3: الشفوي.'),

  ('60000000-0000-0000-0000-000000000002', 'FR', 'Master en Finance et Marchés', NULL),
  ('60000000-0000-0000-0000-000000000002', 'EN', 'Master in Finance and Markets', NULL),
  ('60000000-0000-0000-0000-000000000002', 'AR', 'ماستر في المالية والأسواق', NULL),

  ('60000000-0000-0000-0000-000000000003', 'FR', 'Doctorat en Sciences de la Vie', 'Étape 1: Dossier. Étape 2: Entretien.'),
  ('60000000-0000-0000-0000-000000000003', 'EN', 'PhD in Life Sciences', 'Step 1: Application. Step 2: Interview.'),
  ('60000000-0000-0000-0000-000000000003', 'AR', 'دكتوراه في علوم الحياة', 'المرحلة 1: الملف. المرحلة 2: المقابلة.')
ON CONFLICT (program_id, locale) DO NOTHING;
