CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name varchar NOT NULL,
  email varchar NOT NULL,
  message varchar NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- contrant 
-- if type == "form" name/email/message should NOT allow NULL 
-- else if type == "report" name/email/message should allow NULL 

-- type == "form" -> reply to email
-- type == "report" -> don't reply