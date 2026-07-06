INSERT INTO filiere_translations (filiere_id, locale, name) VALUES
  ('10000000-0000-0000-0000-000000000001', 'FR', 'Sciences Mathématiques'),
  ('10000000-0000-0000-0000-000000000001', 'EN', 'Mathematical Sciences'),
  ('10000000-0000-0000-0000-000000000001', 'AR', 'العلوم الرياضية'),

  ('10000000-0000-0000-0000-000000000002', 'FR', 'Sciences Physique-Chimie'),
  ('10000000-0000-0000-0000-000000000002', 'EN', 'Physics-Chemistry Sciences'),
  ('10000000-0000-0000-0000-000000000002', 'AR', 'العلوم الفيزيائية'),

  ('10000000-0000-0000-0000-000000000003', 'FR', 'Sciences Économiques et Gestion'),
  ('10000000-0000-0000-0000-000000000003', 'EN', 'Economics and Management'),
  ('10000000-0000-0000-0000-000000000003', 'AR', 'العلوم الاقتصادية والتدبير')
ON CONFLICT (filiere_id, locale) DO NOTHING;
