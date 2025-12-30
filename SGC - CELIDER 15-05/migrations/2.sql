
CREATE TABLE evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_name TEXT NOT NULL,
  event_date DATE NOT NULL,
  rating TEXT,
  report_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evaluations_date ON evaluations(event_date);

CREATE TABLE evaluation_volunteers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  evaluation_id INTEGER NOT NULL,
  volunteer_id INTEGER NOT NULL,
  role TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evaluation_volunteers_evaluation ON evaluation_volunteers(evaluation_id);
CREATE INDEX idx_evaluation_volunteers_volunteer ON evaluation_volunteers(volunteer_id);
