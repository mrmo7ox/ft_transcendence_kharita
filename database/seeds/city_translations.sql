INSERT INTO city_translations (city_id, locale, name, region) VALUES
  ('30000000-0000-0000-0000-000000000001', 'FR', 'Casablanca', 'Casablanca-Settat'),
  ('30000000-0000-0000-0000-000000000001', 'EN', 'Casablanca', 'Casablanca-Settat'),
  ('30000000-0000-0000-0000-000000000001', 'AR', 'الدار البيضاء', 'الدار البيضاء سطات'),

  ('30000000-0000-0000-0000-000000000002', 'FR', 'Rabat', 'Rabat-Salé-Kénitra'),
  ('30000000-0000-0000-0000-000000000002', 'EN', 'Rabat', 'Rabat-Sale-Kenitra'),
  ('30000000-0000-0000-0000-000000000002', 'AR', 'الرباط', 'الرباط سلا القنيطرة'),

  ('30000000-0000-0000-0000-000000000003', 'FR', 'Marrakech', 'Marrakech-Safi'),
  ('30000000-0000-0000-0000-000000000003', 'EN', 'Marrakech', 'Marrakech-Safi'),
  ('30000000-0000-0000-0000-000000000003', 'AR', 'مراكش', 'مراكش آسفي')
ON CONFLICT (city_id, locale) DO NOTHING;
