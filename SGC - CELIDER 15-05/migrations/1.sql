
CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE volunteers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  unique_code TEXT NOT NULL UNIQUE,
  email TEXT,
  phone TEXT,
  points INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  is_temp_admin BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_volunteers_unique_code ON volunteers(unique_code);
CREATE INDEX idx_volunteers_points ON volunteers(points DESC);

CREATE TABLE educational_centers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  address TEXT,
  contact_person TEXT,
  phone TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workshops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  workshop_date DATE NOT NULL,
  status TEXT DEFAULT 'waiting',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workshops_center_id ON workshops(center_id);
CREATE INDEX idx_workshops_date ON workshops(workshop_date);

CREATE TABLE workshop_volunteers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workshop_id INTEGER NOT NULL,
  volunteer_id INTEGER NOT NULL,
  role TEXT,
  rating INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_workshop_volunteers_workshop ON workshop_volunteers(workshop_id);
CREATE INDEX idx_workshop_volunteers_volunteer ON workshop_volunteers(volunteer_id);
