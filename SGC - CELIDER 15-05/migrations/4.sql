
CREATE TABLE app_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_name TEXT NOT NULL DEFAULT 'TrainHub',
  app_logo_url TEXT,
  theme TEXT NOT NULL DEFAULT 'light',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO app_settings (app_name, theme) VALUES ('TrainHub', 'light');
