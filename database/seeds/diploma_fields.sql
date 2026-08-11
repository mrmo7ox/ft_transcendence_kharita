INSERT INTO diploma_fields (diploma_id, field_id)
SELECT d.id, f.id
FROM diplomas d
CROSS JOIN (
  VALUES
    ('91000000-0000-0000-0000-000000000001'::uuid),
    ('91000000-0000-0000-0000-000000000002'::uuid),
    ('91000000-0000-0000-0000-000000000003'::uuid)
) AS f(id)
WHERE d.diploma_group = 'BAC'
ON CONFLICT (diploma_id, field_id) DO NOTHING;

INSERT INTO diploma_fields (diploma_id, field_id)
SELECT d.id, '91000000-0000-0000-0000-000000000004'::uuid
FROM diplomas d
WHERE d.diploma_group = 'DOCTORAT'
ON CONFLICT (diploma_id, field_id) DO NOTHING;