INSERT INTO university_locations (id, university_id, city_id, address, website, longitude, latitude, image_url) VALUES
  ('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'Km 7, Route El Jadida, Casablanca', 'https://ensam-casablanca.ma', -7.650000, 33.550000, 'https://example.com/img/ensa-casa.jpg'),
  ('50000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 'Technopolis, Rabat-Shore', 'https://uir.ac.ma', -6.860000, 34.010000, 'https://example.com/img/uir.jpg'),
  ('50000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000003', 'Lot 660, Hay Moulay Rachid, Ben Guerir', 'https://um6p.ma', -7.950000, 32.230000, 'https://example.com/img/um6p.jpg')
ON CONFLICT (id) DO NOTHING;
