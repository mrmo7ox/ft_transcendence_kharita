INSERT INTO job_titles (id, title, salary) VALUES
  (
    'a1000000-0000-0000-0000-000000000001',
    'Software Engineer',
    12000
  ),
  (
    'a1000000-0000-0000-0000-000000000002',
    'Data Scientist',
    14000
  ),
  (
    'a1000000-0000-0000-0000-000000000003',
    'Civil Engineer',
    11000
  )
ON CONFLICT (id) DO NOTHING;