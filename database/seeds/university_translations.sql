INSERT INTO university_translations (university_id, locale, name, description) VALUES
  ('40000000-0000-0000-0000-000000000001', 'FR', 'École Nationale des Sciences Appliquées', 'Grande école publique d''ingénierie.'),
  ('40000000-0000-0000-0000-000000000001', 'EN', 'National School of Applied Sciences', 'Public engineering graduate school.'),
  ('40000000-0000-0000-0000-000000000001', 'AR', 'المدرسة الوطنية للعلوم التطبيقية', 'مدرسة عمومية للهندسة.'),

  ('40000000-0000-0000-0000-000000000002', 'FR', 'Université Internationale de Rabat', 'Université privée pluridisciplinaire.'),
  ('40000000-0000-0000-0000-000000000002', 'EN', 'International University of Rabat', 'Private multidisciplinary university.'),
  ('40000000-0000-0000-0000-000000000002', 'AR', 'الجامعة الدولية بالرباط', 'جامعة خاصة متعددة التخصصات.'),

  ('40000000-0000-0000-0000-000000000003', 'FR', 'Université Mohammed VI Polytechnique', 'Université semi-publique orientée recherche.'),
  ('40000000-0000-0000-0000-000000000003', 'EN', 'Mohammed VI Polytechnic University', 'Semi-public research-oriented university.'),
  ('40000000-0000-0000-0000-000000000003', 'AR', 'جامعة محمد السادس متعددة التقنيات', 'جامعة شبه عمومية موجهة نحو البحث.')
ON CONFLICT (university_id, locale) DO NOTHING;
