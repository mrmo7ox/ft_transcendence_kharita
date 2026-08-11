INSERT INTO diploma_translations (diploma_id, locale, name)
SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Mathématiques A' FROM diplomas WHERE code = 'BAC_SC_MATH_A' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Mathematics A' FROM diplomas WHERE code = 'BAC_SC_MATH_A' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم رياضية أ' FROM diplomas WHERE code = 'BAC_SC_MATH_A' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Mathématiques B' FROM diplomas WHERE code = 'BAC_SC_MATH_B' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Mathematics B' FROM diplomas WHERE code = 'BAC_SC_MATH_B' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم رياضية ب' FROM diplomas WHERE code = 'BAC_SC_MATH_B' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Physiques' FROM diplomas WHERE code = 'BAC_SC_PHY' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Physical Sciences' FROM diplomas WHERE code = 'BAC_SC_PHY' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم فيزيائية' FROM diplomas WHERE code = 'BAC_SC_PHY' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences de la Vie et de la Terre' FROM diplomas WHERE code = 'BAC_SVT' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Life and Earth Sciences' FROM diplomas WHERE code = 'BAC_SVT' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم الحياة والأرض' FROM diplomas WHERE code = 'BAC_SVT' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Économiques' FROM diplomas WHERE code = 'BAC_SC_ECO' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Economic Sciences' FROM diplomas WHERE code = 'BAC_SC_ECO' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم اقتصادية' FROM diplomas WHERE code = 'BAC_SC_ECO' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Techniques de Gestion et Comptabilité' FROM diplomas WHERE code = 'BAC_TGC' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Management and Accounting Techniques' FROM diplomas WHERE code = 'BAC_TGC' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا تقنيات التسيير والمحاسبة' FROM diplomas WHERE code = 'BAC_TGC' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences et Technologies Électriques' FROM diplomas WHERE code = 'BAC_STE' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Electrical Sciences and Technologies' FROM diplomas WHERE code = 'BAC_STE' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم وتقنيات الكهرباء' FROM diplomas WHERE code = 'BAC_STE' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences et Technologies Mécaniques' FROM diplomas WHERE code = 'BAC_STM' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Mechanical Sciences and Technologies' FROM diplomas WHERE code = 'BAC_STM' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم وتقنيات الميكانيك' FROM diplomas WHERE code = 'BAC_STM' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Lettres' FROM diplomas WHERE code = 'BAC_LETTRES' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Literature' FROM diplomas WHERE code = 'BAC_LETTRES' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا آداب' FROM diplomas WHERE code = 'BAC_LETTRES' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Humaines' FROM diplomas WHERE code = 'BAC_SC_HUMAINES' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Humanities' FROM diplomas WHERE code = 'BAC_SC_HUMAINES' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم إنسانية' FROM diplomas WHERE code = 'BAC_SC_HUMAINES' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Sciences Agronomiques' FROM diplomas WHERE code = 'BAC_AGRO' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Agronomic Sciences' FROM diplomas WHERE code = 'BAC_AGRO' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا علوم فلاحية' FROM diplomas WHERE code = 'BAC_AGRO' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Arts Appliqués' FROM diplomas WHERE code = 'BAC_ARTS' UNION ALL
SELECT id, 'EN'::locale_type, 'Baccalaureate Applied Arts' FROM diplomas WHERE code = 'BAC_ARTS' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا فنون تطبيقية' FROM diplomas WHERE code = 'BAC_ARTS' UNION ALL

SELECT id, 'FR'::locale_type, 'Baccalauréat Professionnel' FROM diplomas WHERE code = 'BAC_PRO' UNION ALL
SELECT id, 'EN'::locale_type, 'Professional Baccalaureate' FROM diplomas WHERE code = 'BAC_PRO' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا مهنية' FROM diplomas WHERE code = 'BAC_PRO' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Sciences Mathématiques' FROM diplomas WHERE code = 'BAC_LIBRE_SC_MATH' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Mathematics' FROM diplomas WHERE code = 'BAC_LIBRE_SC_MATH' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة علوم رياضية' FROM diplomas WHERE code = 'BAC_LIBRE_SC_MATH' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Sciences Physiques' FROM diplomas WHERE code = 'BAC_LIBRE_SC_PHY' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Physical Sciences' FROM diplomas WHERE code = 'BAC_LIBRE_SC_PHY' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة علوم فيزيائية' FROM diplomas WHERE code = 'BAC_LIBRE_SC_PHY' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Sciences de la Vie et de la Terre' FROM diplomas WHERE code = 'BAC_LIBRE_SVT' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Life and Earth Sciences' FROM diplomas WHERE code = 'BAC_LIBRE_SVT' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة علوم الحياة والأرض' FROM diplomas WHERE code = 'BAC_LIBRE_SVT' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Sciences Économiques' FROM diplomas WHERE code = 'BAC_LIBRE_SC_ECO' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Economic Sciences' FROM diplomas WHERE code = 'BAC_LIBRE_SC_ECO' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة علوم اقتصادية' FROM diplomas WHERE code = 'BAC_LIBRE_SC_ECO' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Lettres' FROM diplomas WHERE code = 'BAC_LIBRE_LETTRES' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Literature' FROM diplomas WHERE code = 'BAC_LIBRE_LETTRES' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة آداب' FROM diplomas WHERE code = 'BAC_LIBRE_LETTRES' UNION ALL

SELECT id, 'FR'::locale_type, 'Bac Libre Sciences Humaines' FROM diplomas WHERE code = 'BAC_LIBRE_SC_HUMAINES' UNION ALL
SELECT id, 'EN'::locale_type, 'Free Baccalaureate Humanities' FROM diplomas WHERE code = 'BAC_LIBRE_SC_HUMAINES' UNION ALL
SELECT id, 'AR'::locale_type, 'بكالوريا حرة علوم إنسانية' FROM diplomas WHERE code = 'BAC_LIBRE_SC_HUMAINES' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Sciences de la Matière Physique (SMP)' FROM diplomas WHERE code = 'DEUG_SMP' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Physical Matter Sciences (SMP)' FROM diplomas WHERE code = 'DEUG_SMP' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG علوم المادة الفيزيائية' FROM diplomas WHERE code = 'DEUG_SMP' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Sciences de la Matière Chimie (SMC)' FROM diplomas WHERE code = 'DEUG_SMC' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Chemistry Matter Sciences (SMC)' FROM diplomas WHERE code = 'DEUG_SMC' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG علوم المادة الكيمياء' FROM diplomas WHERE code = 'DEUG_SMC' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Sciences Mathématiques et Applications (SMA)' FROM diplomas WHERE code = 'DEUG_SMA' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Mathematics and Applications (SMA)' FROM diplomas WHERE code = 'DEUG_SMA' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG علوم الرياضيات والتطبيقات' FROM diplomas WHERE code = 'DEUG_SMA' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Sciences Mathématiques et Informatique (SMI)' FROM diplomas WHERE code = 'DEUG_SMI' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Mathematics and Computer Science (SMI)' FROM diplomas WHERE code = 'DEUG_SMI' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG علوم الرياضيات والمعلوماتية' FROM diplomas WHERE code = 'DEUG_SMI' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Sciences de la Vie et de la Terre (SVI/STU)' FROM diplomas WHERE code = 'DEUG_SVI' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Life and Earth Sciences (SVI/STU)' FROM diplomas WHERE code = 'DEUG_SVI' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG علوم الحياة والأرض' FROM diplomas WHERE code = 'DEUG_SVI' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Économie et Gestion' FROM diplomas WHERE code = 'DEUG_ECO' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Economics and Management' FROM diplomas WHERE code = 'DEUG_ECO' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG الاقتصاد والتسيير' FROM diplomas WHERE code = 'DEUG_ECO' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Droit en Français' FROM diplomas WHERE code = 'DEUG_DROIT_FR' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Law (French)' FROM diplomas WHERE code = 'DEUG_DROIT_FR' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG القانون بالفرنسية' FROM diplomas WHERE code = 'DEUG_DROIT_FR' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUG Droit en Arabe' FROM diplomas WHERE code = 'DEUG_DROIT_AR' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUG Law (Arabic)' FROM diplomas WHERE code = 'DEUG_DROIT_AR' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUG القانون بالعربية' FROM diplomas WHERE code = 'DEUG_DROIT_AR' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUST Mathématiques, Informatique, Physique' FROM diplomas WHERE code = 'DEUST_MIP' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUST Mathematics, Computer Science, Physics' FROM diplomas WHERE code = 'DEUST_MIP' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUST الرياضيات، المعلوماتية، الفيزياء' FROM diplomas WHERE code = 'DEUST_MIP' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUST Mathématiques, Informatique, Physique, Chimie' FROM diplomas WHERE code = 'DEUST_MIPC' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUST Mathematics, Computer Science, Physics, Chemistry' FROM diplomas WHERE code = 'DEUST_MIPC' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUST الرياضيات، المعلوماتية، الفيزياء، الكيمياء' FROM diplomas WHERE code = 'DEUST_MIPC' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUST Biologie, Chimie, Géologie' FROM diplomas WHERE code = 'DEUST_BCG' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUST Biology, Chemistry, Geology' FROM diplomas WHERE code = 'DEUST_BCG' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUST البيولوجيا، الكيمياء، الجيولوجيا' FROM diplomas WHERE code = 'DEUST_BCG' UNION ALL

SELECT id, 'FR'::locale_type, 'DEUST Génie Électrique et Génie Mécanique' FROM diplomas WHERE code = 'DEUST_GEGM' UNION ALL
SELECT id, 'EN'::locale_type, 'DEUST Electrical Engineering and Mechanical Engineering' FROM diplomas WHERE code = 'DEUST_GEGM' UNION ALL
SELECT id, 'AR'::locale_type, 'DEUST الهندسة الكهربائية والهندسة الميكانيكية' FROM diplomas WHERE code = 'DEUST_GEGM' UNION ALL

SELECT id, 'FR'::locale_type, 'DUT Informatique' FROM diplomas WHERE code = 'DUT_INFO' UNION ALL
SELECT id, 'EN'::locale_type, 'DUT Computer Science' FROM diplomas WHERE code = 'DUT_INFO' UNION ALL
SELECT id, 'AR'::locale_type, 'DUT المعلوماتية' FROM diplomas WHERE code = 'DUT_INFO' UNION ALL

SELECT id, 'FR'::locale_type, 'DUT Gestion des Entreprises' FROM diplomas WHERE code = 'DUT_GE' UNION ALL
SELECT id, 'EN'::locale_type, 'DUT Business Management' FROM diplomas WHERE code = 'DUT_GE' UNION ALL
SELECT id, 'AR'::locale_type, 'DUT تسيير المقاولات' FROM diplomas WHERE code = 'DUT_GE' UNION ALL

SELECT id, 'FR'::locale_type, 'DUT Techniques de Management' FROM diplomas WHERE code = 'DUT_TM' UNION ALL
SELECT id, 'EN'::locale_type, 'DUT Management Techniques' FROM diplomas WHERE code = 'DUT_TM' UNION ALL
SELECT id, 'AR'::locale_type, 'DUT تقنيات التسيير' FROM diplomas WHERE code = 'DUT_TM' UNION ALL

SELECT id, 'FR'::locale_type, 'DUT Génie Électrique et Informatique Industrielle' FROM diplomas WHERE code = 'DUT_GEII' UNION ALL
SELECT id, 'EN'::locale_type, 'DUT Electrical Engineering and Industrial IT' FROM diplomas WHERE code = 'DUT_GEII' UNION ALL
SELECT id, 'AR'::locale_type, 'DUT الهندسة الكهربائية والمعلوماتية الصناعية' FROM diplomas WHERE code = 'DUT_GEII' UNION ALL

SELECT id, 'FR'::locale_type, 'DUT Génie Mécanique et Productique' FROM diplomas WHERE code = 'DUT_GMP' UNION ALL
SELECT id, 'EN'::locale_type, 'DUT Mechanical Engineering and Production' FROM diplomas WHERE code = 'DUT_GMP' UNION ALL
SELECT id, 'AR'::locale_type, 'DUT الهندسة الميكانيكية والإنتاجية' FROM diplomas WHERE code = 'DUT_GMP' UNION ALL

SELECT id, 'FR'::locale_type, 'BTS Développement des Systèmes d''Information' FROM diplomas WHERE code = 'BTS_DSI' UNION ALL
SELECT id, 'EN'::locale_type, 'BTS Information Systems Development' FROM diplomas WHERE code = 'BTS_DSI' UNION ALL
SELECT id, 'AR'::locale_type, 'BTS تطوير أنظمة المعلومات' FROM diplomas WHERE code = 'BTS_DSI' UNION ALL

SELECT id, 'FR'::locale_type, 'BTS Comptabilité et Gestion' FROM diplomas WHERE code = 'BTS_CG' UNION ALL
SELECT id, 'EN'::locale_type, 'BTS Accounting and Management' FROM diplomas WHERE code = 'BTS_CG' UNION ALL
SELECT id, 'AR'::locale_type, 'BTS المحاسبة والتسيير' FROM diplomas WHERE code = 'BTS_CG' UNION ALL

SELECT id, 'FR'::locale_type, 'BTS Management Commercial Opérationnel' FROM diplomas WHERE code = 'BTS_MCO' UNION ALL
SELECT id, 'EN'::locale_type, 'BTS Operational Commercial Management' FROM diplomas WHERE code = 'BTS_MCO' UNION ALL
SELECT id, 'AR'::locale_type, 'BTS التسيير التجاري العملياتي' FROM diplomas WHERE code = 'BTS_MCO' UNION ALL

SELECT id, 'FR'::locale_type, 'BTS Systèmes Électroniques' FROM diplomas WHERE code = 'BTS_SE' UNION ALL
SELECT id, 'EN'::locale_type, 'BTS Electronic Systems' FROM diplomas WHERE code = 'BTS_SE' UNION ALL
SELECT id, 'AR'::locale_type, 'BTS الأنظمة الإلكترونية' FROM diplomas WHERE code = 'BTS_SE' UNION ALL

SELECT id, 'FR'::locale_type, 'Licence Fondamentale' FROM diplomas WHERE code = 'LICENCE_FONDAMENTALE' UNION ALL
SELECT id, 'EN'::locale_type, 'Fundamental Bachelor''s Degree' FROM diplomas WHERE code = 'LICENCE_FONDAMENTALE' UNION ALL
SELECT id, 'AR'::locale_type, 'إجازة أساسية' FROM diplomas WHERE code = 'LICENCE_FONDAMENTALE' UNION ALL

SELECT id, 'FR'::locale_type, 'Licence Professionnelle' FROM diplomas WHERE code = 'LICENCE_PRO' UNION ALL
SELECT id, 'EN'::locale_type, 'Professional Bachelor''s Degree' FROM diplomas WHERE code = 'LICENCE_PRO' UNION ALL
SELECT id, 'AR'::locale_type, 'إجازة مهنية' FROM diplomas WHERE code = 'LICENCE_PRO' UNION ALL

SELECT id, 'FR'::locale_type, 'Licence en Éducation' FROM diplomas WHERE code = 'LICENCE_EDUCATION' UNION ALL
SELECT id, 'EN'::locale_type, 'Bachelor''s Degree in Education' FROM diplomas WHERE code = 'LICENCE_EDUCATION' UNION ALL
SELECT id, 'AR'::locale_type, 'إجازة في التربية' FROM diplomas WHERE code = 'LICENCE_EDUCATION' UNION ALL

SELECT id, 'FR'::locale_type, 'Master Fondamental / Recherche' FROM diplomas WHERE code = 'MASTER_RECHERCHE' UNION ALL
SELECT id, 'EN'::locale_type, 'Research Master''s Degree' FROM diplomas WHERE code = 'MASTER_RECHERCHE' UNION ALL
SELECT id, 'AR'::locale_type, 'ماستر بحث' FROM diplomas WHERE code = 'MASTER_RECHERCHE' UNION ALL

SELECT id, 'FR'::locale_type, 'Master Spécialisé' FROM diplomas WHERE code = 'MASTER_SPECIALISE' UNION ALL
SELECT id, 'EN'::locale_type, 'Specialized Master''s Degree' FROM diplomas WHERE code = 'MASTER_SPECIALISE' UNION ALL
SELECT id, 'AR'::locale_type, 'ماستر متخصص' FROM diplomas WHERE code = 'MASTER_SPECIALISE' UNION ALL

SELECT id, 'FR'::locale_type, 'Diplôme d''Ingénieur d''État' FROM diplomas WHERE code = 'INGENIEUR_ETAT' UNION ALL
SELECT id, 'EN'::locale_type, 'State Engineering Degree' FROM diplomas WHERE code = 'INGENIEUR_ETAT' UNION ALL
SELECT id, 'AR'::locale_type, 'مهندس دولة' FROM diplomas WHERE code = 'INGENIEUR_ETAT' UNION ALL

SELECT id, 'FR'::locale_type, 'Diplôme de l''ENCG' FROM diplomas WHERE code = 'DENCG' UNION ALL
SELECT id, 'EN'::locale_type, 'ENCG Diploma' FROM diplomas WHERE code = 'DENCG' UNION ALL
SELECT id, 'AR'::locale_type, 'شهادة ENCG' FROM diplomas WHERE code = 'DENCG' UNION ALL

SELECT id, 'FR'::locale_type, 'Doctorat (PhD)' FROM diplomas WHERE code = 'DOCTORAT' UNION ALL
SELECT id, 'EN'::locale_type, 'Doctorate (PhD)' FROM diplomas WHERE code = 'DOCTORAT' UNION ALL
SELECT id, 'AR'::locale_type, 'دكتوراه' FROM diplomas WHERE code = 'DOCTORAT' UNION ALL

SELECT id, 'FR'::locale_type, 'Doctorat en Médecine' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE' UNION ALL
SELECT id, 'EN'::locale_type, 'Doctor of Medicine' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE' UNION ALL
SELECT id, 'AR'::locale_type, 'دكتوراه في الطب' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE' UNION ALL

SELECT id, 'FR'::locale_type, 'Doctorat en Pharmacie' FROM diplomas WHERE code = 'DOCTORAT_PHARMACIE' UNION ALL
SELECT id, 'EN'::locale_type, 'Doctor of Pharmacy' FROM diplomas WHERE code = 'DOCTORAT_PHARMACIE' UNION ALL
SELECT id, 'AR'::locale_type, 'دكتوراه في الصيدلة' FROM diplomas WHERE code = 'DOCTORAT_PHARMACIE' UNION ALL

SELECT id, 'FR'::locale_type, 'Doctorat en Médecine Dentaire' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE_DENTAIRE' UNION ALL
SELECT id, 'EN'::locale_type, 'Doctor of Dental Medicine' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE_DENTAIRE' UNION ALL
SELECT id, 'AR'::locale_type, 'دكتوراه في طب الأسنان' FROM diplomas WHERE code = 'DOCTORAT_MEDECINE_DENTAIRE'
ON CONFLICT (diploma_id, locale) DO NOTHING;