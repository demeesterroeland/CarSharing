-- What changed in the figures people settle on: who, when, and the values before and after (#429).
-- Names are stored as they were, so the log stays readable when someone is renamed or removed.
CREATE TABLE IF NOT EXISTS change_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  actor_id    INTEGER,
  actor_name  TEXT,
  action      TEXT NOT NULL,   -- update | delete | lock | unlock
  entity      TEXT NOT NULL,   -- trip | fuel | expense | payment | car | person | year
  entity_id   INTEGER NOT NULL,
  before_json TEXT,
  after_json  TEXT
);
