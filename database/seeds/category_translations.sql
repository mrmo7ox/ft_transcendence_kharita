INSERT INTO category_translations (category_id, locale, name)
SELECT id, 'FR'::locale_type, 'Sciences, Technologie et Ingénierie'
FROM categories WHERE name = 'SCIENCE_TECHNOLOGY_ENGINEERING'
UNION ALL
SELECT id, 'EN'::locale_type, 'Science, Technology and Engineering'
FROM categories WHERE name = 'SCIENCE_TECHNOLOGY_ENGINEERING'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال العلوم والتكنولوجيا والهندسة'
FROM categories WHERE name = 'SCIENCE_TECHNOLOGY_ENGINEERING'

UNION ALL
SELECT id, 'FR'::locale_type, 'Éducation et Enseignement'
FROM categories WHERE name = 'EDUCATION_TEACHING'
UNION ALL
SELECT id, 'EN'::locale_type, 'Education and Teaching'
FROM categories WHERE name = 'EDUCATION_TEACHING'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال التربية والتعليم'
FROM categories WHERE name = 'EDUCATION_TEACHING'

UNION ALL
SELECT id, 'FR'::locale_type, 'Médical et Paramédical'
FROM categories WHERE name = 'MEDICAL_PARAMEDICAL'
UNION ALL
SELECT id, 'EN'::locale_type, 'Medical and Paramedical'
FROM categories WHERE name = 'MEDICAL_PARAMEDICAL'
UNION ALL
SELECT id, 'AR'::locale_type, 'المجال الطبي وشبه الطبي'
FROM categories WHERE name = 'MEDICAL_PARAMEDICAL'

UNION ALL
SELECT id, 'FR'::locale_type, 'Sciences Islamiques'
FROM categories WHERE name = 'ISLAMIC_SCIENCES'
UNION ALL
SELECT id, 'EN'::locale_type, 'Islamic Sciences'
FROM categories WHERE name = 'ISLAMIC_SCIENCES'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال العلوم الإسلامية'
FROM categories WHERE name = 'ISLAMIC_SCIENCES'

UNION ALL
SELECT id, 'FR'::locale_type, 'Langues, Cultures, Communication, Arts et Sciences Sociales'
FROM categories WHERE name = 'LANGUAGES_CULTURE_ARTS_SOCIAL'
UNION ALL
SELECT id, 'EN'::locale_type, 'Languages, Cultures, Communication, Arts and Social Sciences'
FROM categories WHERE name = 'LANGUAGES_CULTURE_ARTS_SOCIAL'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال اللغات والثقافات والتواصل والفنون والعلوم الاجتماعية'
FROM categories WHERE name = 'LANGUAGES_CULTURE_ARTS_SOCIAL'

UNION ALL
SELECT id, 'FR'::locale_type, 'Sport et Éducation Physique'
FROM categories WHERE name = 'SPORTS_PHYSICAL_EDUCATION'
UNION ALL
SELECT id, 'EN'::locale_type, 'Sports and Physical Education'
FROM categories WHERE name = 'SPORTS_PHYSICAL_EDUCATION'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال الرياضة والتربية البدنية'
FROM categories WHERE name = 'SPORTS_PHYSICAL_EDUCATION'

UNION ALL
SELECT id, 'FR'::locale_type, 'Agriculture, Environnement et Développement Durable'
FROM categories WHERE name = 'AGRICULTURE_ENVIRONMENT_SUSTAINABLE'
UNION ALL
SELECT id, 'EN'::locale_type, 'Agriculture, Environment and Sustainable Development'
FROM categories WHERE name = 'AGRICULTURE_ENVIRONMENT_SUSTAINABLE'
UNION ALL
SELECT id, 'AR'::locale_type, 'المجال الفلاحي والبيئي والتنمية المستدامة'
FROM categories WHERE name = 'AGRICULTURE_ENVIRONMENT_SUSTAINABLE'

UNION ALL
SELECT id, 'FR'::locale_type, 'Tourisme et Hôtellerie'
FROM categories WHERE name = 'TOURISM_HOSPITALITY'
UNION ALL
SELECT id, 'EN'::locale_type, 'Tourism and Hospitality'
FROM categories WHERE name = 'TOURISM_HOSPITALITY'
UNION ALL
SELECT id, 'AR'::locale_type, 'المجال السياحي والفندقي'
FROM categories WHERE name = 'TOURISM_HOSPITALITY'

UNION ALL
SELECT id, 'FR'::locale_type, 'Économie, Commerce et Gestion'
FROM categories WHERE name = 'ECONOMICS_TRADE_MANAGEMENT'
UNION ALL
SELECT id, 'EN'::locale_type, 'Economics, Trade and Management'
FROM categories WHERE name = 'ECONOMICS_TRADE_MANAGEMENT'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال الاقتصاد والتجارة والتسيير'
FROM categories WHERE name = 'ECONOMICS_TRADE_MANAGEMENT'

UNION ALL
SELECT id, 'FR'::locale_type, 'Urbanisme, Travaux Publics et Logistique'
FROM categories WHERE name = 'URBAN_PLANNING_PUBLIC_WORKS_LOGISTICS'
UNION ALL
SELECT id, 'EN'::locale_type, 'Urban Planning, Public Works and Logistics'
FROM categories WHERE name = 'URBAN_PLANNING_PUBLIC_WORKS_LOGISTICS'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال التعمير، الأشغال العمومية واللوجستيك'
FROM categories WHERE name = 'URBAN_PLANNING_PUBLIC_WORKS_LOGISTICS'

UNION ALL
SELECT id, 'FR'::locale_type, 'Domaine Maritime'
FROM categories WHERE name = 'MARITIME'
UNION ALL
SELECT id, 'EN'::locale_type, 'Maritime Field'
FROM categories WHERE name = 'MARITIME'
UNION ALL
SELECT id, 'AR'::locale_type, 'المجال البحري'
FROM categories WHERE name = 'MARITIME'

UNION ALL
SELECT id, 'FR'::locale_type, 'Défense et Sécurité'
FROM categories WHERE name = 'DEFENSE_SECURITY'
UNION ALL
SELECT id, 'EN'::locale_type, 'Defense and Security'
FROM categories WHERE name = 'DEFENSE_SECURITY'
UNION ALL
SELECT id, 'AR'::locale_type, 'مجال الدفاع والأمن'
FROM categories WHERE name = 'DEFENSE_SECURITY'

ON CONFLICT (category_id, locale) DO NOTHING;