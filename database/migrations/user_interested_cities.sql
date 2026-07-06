CREATE TABLE IF NOT EXISTS user_interested_cities (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,

  PRIMARY KEY (user_id, city_id)
);
